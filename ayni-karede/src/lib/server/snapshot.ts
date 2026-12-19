import "server-only";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { mkdtemp, readFile, writeFile, unlink, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { put, get, del, BlobPreconditionFailedError } from "@vercel/blob";
import type { Connection } from "./database";

const key = "duet/v1/index.sqlite";
const schema = `
pragma secure_delete=on;
pragma foreign_keys=on;
create table if not exists booth_sessions(
 id text primary key, creator integer not null check(creator in(1,2)),
 status text default 'draft' check(status in('draft','invited','completed','revoked')),
 invite_hash text unique,invite_version integer default 0,revision integer default 0,
 gift text not null,created_at text default (now()),expires_at text not null,completed_at text);
create table if not exists booth_photos(
 session_id text references booth_sessions(id) on delete cascade,
 side text not null check(side in('left','right')),
 position integer not null check(position between 1 and 4),
 jpeg text not null,request_id text not null unique,created_at text default (now()),
 primary key(session_id,side,position));
create table if not exists booth_attempts(fingerprint text primary key,failures integer not null,until_at text not null);
create table if not exists garbage(path text primary key);
create trigger if not exists replaced after update of jpeg on booth_photos begin
 insert or ignore into garbage values(old.jpeg);end;
create trigger if not exists removed after delete on booth_photos begin
 insert or ignore into garbage values(old.jpeg);end;
`;
// Every photo has an immutable random name. Losing a metadata race can never overwrite a frame.
export async function storePhoto(bytes: Buffer, expires: string) {
  const name = "duet/v1/photos/" + randomUUID() + ".jpg";
  await put(name, bytes, {
    access: "private",
    contentType: "image/jpeg",
    addRandomSuffix: false,
    allowOverwrite: false,
    ttlDays: Math.max(
      1,
      Math.ceil((Date.parse(expires) - Date.now()) / 86400000) + 1,
    ),
  });
  return name;
}
async function download(name: string) {
  const item = await get(name, { access: "private", useCache: false });
  if (!item) return null;
  if (item.statusCode !== 200 || !item.blob.etag) throw Error("Geçersiz kayıt");
  return {
    bytes: Buffer.from(await new Response(item.stream).arrayBuffer()),
    etag: item.blob.etag,
  };
}
export async function fetchPhoto(path: string) {
  const item = await download(path);
  if (!item) throw Error("Kare bulunamadı");
  return item.bytes;
}
export async function sweep(connection: Connection) {
  const { rows } = await connection.query("select path from garbage limit 500");
  if (!rows.length) return;
  await del(rows.map((r) => r.path));
  for (const row of rows)
    await connection.query("delete from garbage where path=$1", [row.path]);
}
const bindings = (values: unknown[]) =>
  Object.fromEntries(
    values.map((v, i) => [
      "$" + (i + 1),
      (typeof v === "object" && v !== null
        ? JSON.stringify(v)
        : v) as SQLInputValue,
    ]),
  );
export async function snapshot<T>(
  action: (conn: Connection) => Promise<T>,
): Promise<T> {
  for (let i = 0; i < 5; i++) {
    const current = await download(key);
    const dir = await mkdtemp(join(tmpdir(), "duet-"));
    const file = join(dir, "data.sqlite");
    try {
      if (current) await writeFile(file, current.bytes, { mode: 0o600 });
      const db = new DatabaseSync(file);
      let dirty = false;
      let result: T;
      try {
        db.function("now", () => new Date().toISOString());
        db.exec(schema);
        result = await action({
          sqlite: true,
          async query(sql, values = []) {
            const statement = db.prepare(sql);
            if (/^\s*select/i.test(sql)) {
              return { rows: statement.all(bindings(values)), rowCount: 0 };
            }
            dirty = true;
            const rows = statement.all(bindings(values));
            return {
              rows,
              rowCount: Number(db.prepare("select changes() as n").get()?.n),
            };
          },
        });
      } finally {
        db.close();
      }
      if (!dirty) return result;
      try {
        await put(key, await readFile(file), {
          access: "private",
          addRandomSuffix: false,
          contentType: "application/octet-stream",
          ...(current
            ? { ifMatch: current.etag, allowOverwrite: true }
            : { allowOverwrite: false }),
        });
        return result;
      } catch (err) {
        if (
          !(err instanceof BlobPreconditionFailedError) &&
          (current || !(await download(key)))
        )
          throw err;
        await wait(100 * (i + 1));
      }
    } finally {
      await unlink(file).catch(() => {});
      await rmdir(dir).catch(() => {});
    }
  }
  throw Error("Eşzamanlı güncelleme");
}
