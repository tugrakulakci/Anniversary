import { storePhoto, fetchPhoto } from "./snapshot";
import { randomUUID } from "node:crypto";
import "server-only";
import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { readCaption } from "../booth/caption";
import { settings, transaction } from "./database";
import { check, Failure, hash, ok, type Identity } from "./auth";

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const active = "status <> 'revoked' and expires_at>now()";
const summary =
  "id,status,cast(revision as integer) as revision,created_at,expires_at,gift->>'names' as names,gift->>'date' as date";
function gift(person: number | string) {
  if (settings().publicBooth) return { names: "Fotoğraf şeridi", date: "" };
  const {
    OWNER_NAME,
    PARTNER_NAME,
    LETTER,
    PARTNER_LETTER,
    ANNIVERSARY_DATE,
    SALUTATION,
  } = process.env;
  const author = (person === 1 ? OWNER_NAME : PARTNER_NAME) || "";
  return {
    names: [OWNER_NAME, PARTNER_NAME].filter(Boolean).join(" & ") || "İkimiz",
    date: ANNIVERSARY_DATE || "",
    message: {
      author,
      salutation: SALUTATION || "Sevgilim",
      text:
        (person === 1 ? LETTER : PARTNER_LETTER) ||
        "İyi ki varsın. Yıldönümümüz kutlu olsun.",
    },
  };
}
export async function collection(method: string, user: Identity) {
  check(user.role === "owner", 403);
  if (method === "GET") {
    const result = await transaction((db) =>
      db.query(
        "select " +
          summary +
          " from booth_sessions where creator=$1 and " +
          active +
          " order by created_at desc limit 100",
        [user.person],
      ),
    );
    return ok(result.rows);
  }
  check(method === "POST", 405);
  const { days, publicBooth } = settings();
  return transaction(async (db) => {
    if (publicBooth) {
      const {
        rows: [quota],
      } = await db.query(
        "select count(*) as total,count(case when creator=$1 then 1 end) as own from booth_sessions where " +
          active,
        [user.person],
      );
      check(Number(quota.total) < 150, 503);
      check(Number(quota.own) < 6, 422);
    }
    const {
      rows: [row],
    } = await db.query(
      "insert into booth_sessions(creator,expires_at,gift,id) values($1,$2,$3,$4) returning id",
      [
        user.person,
        new Date(Date.now() + days * 86400000).toISOString(),
        gift(user.person),
        randomUUID(),
      ],
    );
    return ok(row);
  });
}
async function encode(req: NextRequest) {
  const body = Buffer.from(await req.arrayBuffer());
  check(body.length <= 2097152, 413);
  try {
    const photo = sharp(body, {
      limitInputPixels: 16000000,
      failOn: "warning",
    });
    const meta = await photo.metadata();
    check(
      ["jpeg", "png", "webp"].includes(meta.format) &&
        meta.width === 900 &&
        meta.height === 900 &&
        (meta.pages ?? 1) === 1,
      415,
    );
    for (const quality of [88, 82, 76, 70]) {
      const jpeg = await photo
        .clone()
        .rotate()
        .grayscale()
        .jpeg({ quality })
        .toBuffer();
      if (jpeg.length <= 524288) return jpeg;
    }
  } catch {
    throw new Failure(415);
  }
  throw new Failure(413);
}

export async function booth(req: NextRequest, path: string, user: Identity) {
  const [root, id, ...rest] = path.split("/");
  const action = rest.join("/");
  const method = req.method;
  check(root === "booths" && uuid.test(id), 404);
  const owner = user.role === "owner";
  const side = owner ? "left" : "right";
  check(owner || id === user.id, 403);
  const write = method !== "GET";
  const expected = req.headers.get("x-revision");
  const requestId = req.headers.get("x-request-id");
  const put = method === "PUT" && /^photos\/[1-4]$/.test(action);
  let savedPath: string | undefined;
  const jpeg = put ? await encode(req) : null;
  const form =
    method === "POST" && action === "invite" && owner
      ? await req.formData().catch(() => null)
      : null;
  return transaction(async (db) => {
    const {
      rows: [row],
    } = await db.query(
      "select " +
        summary +
        ",creator,invite_version from booth_sessions where id=$1 and " +
        active +
        (db.sqlite ? "" : write ? " for update" : " for share"),
      [id],
    );
    check(row, 404);
    check(
      owner
        ? row.creator === user.person
        : row.invite_version === user.version && row.status !== "draft",
      403,
    );
    const complete = row.status === "completed";
    if (!write && action === "letter") {
      check(!settings().publicBooth, 404);
      check(complete, 403);
      const {
        rows: [letter],
      } = await db.query(
        "select gift->'message' as message from booth_sessions where id=$1",
        [id],
      );
      return ok(db.sqlite ? JSON.parse(letter.message) : letter.message);
    }
    if (!write && /^photos\/(left|right)\/[1-4]$/.test(action)) {
      check(!owner || rest[1] === "left" || complete, 403);
      const {
        rows: [photo],
      } = await db.query(
        "select jpeg from booth_photos where session_id=$1 and side=$2 and position=$3",
        [id, rest[1], rest[2]],
      );
      check(photo, 404);
      return new NextResponse(
        new Uint8Array(db.sqlite ? await fetchPhoto(photo.jpeg) : photo.jpeg),
        {
          headers: { "Content-Type": "image/jpeg" },
        },
      );
    }
    const { rows } = await db.query(
      "select side, position, request_id from booth_photos where session_id=$1 order by position",
      [id],
    );
    const positions = (s: string) =>
      rows.filter((p) => p.side === s).map((p) => p.position);
    const left = positions("left"),
      right = positions("right");
    if (!write) {
      check(!action, 404);
      const { id, status, revision, created_at, expires_at, names, date } = row;
      return ok({
        id,
        status,
        revision,
        created_at,
        expires_at,
        names,
        date,
        left,
        right: owner && !complete ? [] : right,
        count: right.length,
        inviteVersion: row.invite_version,
      });
    }
    if (
      put &&
      rows.some(
        (p) =>
          p.side === side &&
          p.position === Number(rest[1]) &&
          p.request_id === requestId,
      )
    )
      return ok({ revision: row.revision });
    if (method === "POST" && action === "complete" && !owner && complete)
      return ok();
    check(expected === String(row.revision), 409);
    if (put) {
      check(requestId && uuid.test(requestId));
      check(row.status === (owner ? "draft" : "invited"), 409);
      await db.query(
        `insert into booth_photos(session_id,side,position,jpeg,request_id) values($1,$2,$3,$4,$5)
 on conflict(session_id,side,position) do update set jpeg=excluded.jpeg,request_id=excluded.request_id,created_at=now()`,
        [
          id,
          side,
          rest[1],
          db.sqlite
            ? (savedPath ??= await storePhoto(jpeg!, row.expires_at))
            : jpeg,
          requestId,
        ],
      );
      await db.query(
        "update booth_sessions set revision=revision+1 where id=$1",
        [id],
      );
      return ok({ revision: row.revision + 1 });
    }
    if (method === "POST" && action === "invite") {
      check(owner, 403);
      check(left.length === 4, 409);
      const first = row.status === "draft";
      const key = randomBytes(32).toString("base64url");
      let frozen;
      if (first) {
        const data = form;
        check(data);
        try {
          const caption = readCaption(data);
          frozen = {
            ...gift(user.person),
            ...caption,
            names:
              caption.names ||
              (settings().publicBooth ? "Fotoğraf şeridi" : "İkimiz"),
          };
        } catch {
          throw new Failure(400);
        }
      }
      await db.query(
        `update booth_sessions set status=case when status='draft' then 'invited' else status end,invite_hash=$2,invite_version=invite_version+1,revision=revision+1,gift=coalesce($3,gift) where id=$1`,
        [id, hash(key), frozen ?? null],
      );
      return ok({
        inviteVersion: row.invite_version + 1,
        link: settings().origin + "/davet#" + key,
        revision: row.revision + 1,
      });
    }
    if (method === "POST" && action === "complete") {
      check(!owner, 403);
      check(
        row.status === "invited" && left.length === 4 && right.length === 4,
        409,
      );
      await db.query(
        "update booth_sessions set status='completed',completed_at=now(),revision=revision+1 where id=$1",
        [id],
      );
      return ok();
    }
    if (method === "DELETE" && !action) {
      check(owner, 403);
      await db.query(
        "update booth_sessions set status='revoked',invite_hash=null,invite_version=invite_version+1,revision=revision+1 where id=$1",
        [id],
      );
      return ok();
    }
    throw new Failure(404);
  });
}
