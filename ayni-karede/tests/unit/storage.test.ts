import { expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { collection, booth } from "../../src/lib/server/booths";
import { cleanup } from "../../src/lib/server/cleanup";
import { login, exchange, type Identity } from "../../src/lib/server/auth";

const { files } = vi.hoisted(() => ({
  files: new Map<string, { bytes: Buffer; etag: string }>(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@vercel/blob", () => {
  class BlobPreconditionFailedError extends Error {}
  return {
    BlobPreconditionFailedError,
    BlobServiceRateLimited: class extends Error {},
    async head(path: string) {
      return { etag: files.get(path)?.etag };
    },
    async get(path: string) {
      const current = files.get(path);
      return current
        ? {
            statusCode: 200,
            blob: { etag: JSON.stringify(current.etag) },
            stream: new Response(new Uint8Array(current.bytes)).body,
          }
        : null;
    },
    async put(
      path: string,
      bytes: Buffer,
      opts: { access: string; ifMatch?: string },
    ) {
      expect(opts.access).toBe("private");
      if (files.get(path)?.etag !== opts.ifMatch)
        throw new BlobPreconditionFailedError();
      files.set(path, { bytes, etag: randomUUID() });
    },
    async del(keys: string[]) {
      for (const key of keys) files.delete(key);
    },
  };
});
it("SQLite · eşzamanlı yazma, özel fotoğraflar ve temizlik", async () => {
  const origin = "https://duet.invalid";
  const password = randomUUID(),
    cron = randomUUID();
  for (const [key, value] of Object.entries({
    APP_ORIGIN: origin,
    BOOTH_MODE: "live",
    BOOTH_STORAGE: "private-blob",
    DATABASE_URL: "",
    BLOB_READ_WRITE_TOKEN: "test",
    OWNER_PASSWORD: password,
    PARTNER_PASSWORD: randomUUID(),
    SESSION_SECRET: randomUUID(),
    CRON_SECRET: cron,
  }))
    vi.stubEnv(key, value);
  const owner: Identity = { role: "owner", person: 1 };
  const request = (method: string, revision: number, body?: BodyInit) =>
    new NextRequest(origin, {
      method,
      body,
      headers: { "x-revision": String(revision), "x-request-id": randomUUID() },
    });
  try {
    await login(request("POST", 0, password));
    await Promise.all([collection("POST", owner), collection("POST", owner)]);
    const all = await (await collection("GET", owner)).json();
    expect(all).toHaveLength(2);
    const id = all[0].id,
      base = "booths/" + id;
    const photo = new Uint8Array(
      await sharp({
        create: { width: 900, height: 900, channels: 3, background: "#aaa" },
      })
        .jpeg()
        .toBuffer(),
    );
    const upload = (n: number, rev: number, user: Identity) =>
      booth(request("PUT", rev, photo), base + "/photos/" + n, user);
    for (let i = 1; i <= 4; i++) await upload(i, i - 1, owner);
    const caption = new FormData();
    caption.set("names", "İkimiz");
    const invite = await (
      await booth(request("POST", 4, caption), base + "/invite", owner)
    ).json();
    await exchange(request("POST", 0, invite.link.split("#")[1]));
    const guest: Identity = { role: "guest", id, version: 1 };
    for (let i = 1; i <= 4; i++) await upload(i, 4 + i, guest);
    await booth(request("POST", 9), base + "/complete", guest);
    const message = await (
      await booth(request("GET", 0), base + "/letter", guest)
    ).json();
    expect(message.text).toBeTruthy();
    const jpeg = await booth(
      request("GET", 0),
      base + "/photos/right/4",
      owner,
    );
    expect(jpeg.headers.get("Content-Type")).toBe("image/jpeg");
    await booth(request("DELETE", 10), base, owner);
    await cleanup(
      new Request(origin, { headers: { authorization: "Bearer " + cron } }),
    );
    expect(files.size).toBe(1);
  } finally {
    vi.unstubAllEnvs();
  }
});
