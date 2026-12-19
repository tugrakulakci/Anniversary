import { readCaption, type Caption } from "@/lib/booth/caption";
import { randomBytes, createHash } from "node:crypto";
import sharp from "sharp";

export const runtime = "nodejs";
type Entry = { caption: Caption; left: Blob[]; right?: Blob[]; owner: string };
const sessions = new Map<string, Entry>();
const headers = { "Cache-Control": "private, no-store" };
const token = () => randomBytes(32).toString("base64url");
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
function fail(status: number) {
  return new Response(null, { headers, status });
}
async function readPhotos(request: Request) {
  const data = await request.formData();
  const files = data.getAll("photo");
  if (files.length !== 4) throw Error();
  const photos: Blob[] = [];
  for (const file of files) {
    if (typeof file === "string" || file.size > 2 * 1024 * 1024) throw Error();
    const image = sharp(await file.arrayBuffer(), {
      limitInputPixels: 900 * 900,
    });
    const meta = await image.metadata();
    if (meta.format !== "jpeg" || meta.width !== 900 || meta.height !== 900)
      throw Error();
    const jpeg = await image.grayscale().jpeg({ quality: 88 }).toBuffer();
    photos.push(new Blob([new Uint8Array(jpeg)], { type: "image/jpeg" }));
  }
  return { photos, caption: readCaption(data) };
}
export async function POST(request: Request) {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.BOOTH_MODE !== "demo"
  )
    return fail(404);
  const origin = request.headers.get("origin");
  if (
    !origin ||
    !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin) ||
    new URL(origin).host !== request.headers.get("host")
  )
    return fail(403);
  const action = request.headers.get("x-action");
  const length = Number(request.headers.get("content-length"));
  if (!Number.isSafeInteger(length) || length > 9 * 1024 * 1024)
    return fail(413);
  if (action === "create") {
    if (!length) return fail(400);
    const left = await readPhotos(request).catch(() => null);
    if (!left) return fail(400);
    if (sessions.size >= 32) return fail(429);
    const guest = token(),
      owner = token(),
      key = hash(guest);
    sessions.set(key, {
      left: left.photos,
      caption: left.caption,
      owner: hash(owner),
    });
    setTimeout(() => sessions.delete(key), 3600000).unref();
    return Response.json({ guest, owner }, { headers });
  }
  const key = hash(request.headers.get("x-key") ?? "");
  const entry = sessions.get(key);
  if (!entry) return fail(404);
  if (action === "finish") {
    if (!length) return fail(400);
    const right = await readPhotos(request).catch(() => null);
    if (!right) return fail(400);
    if (!sessions.has(key) || entry.right) return fail(409);
    entry.right = right.photos;
    return new Response(null, { status: 204, headers });
  }
  if (action === "poll") {
    if (hash(request.headers.get("x-owner") ?? "") !== entry.owner)
      return fail(403);
    if (!entry.right) return new Response(null, { status: 204, headers });
  } else if (action !== "open") return fail(400);
  const data = new FormData();
  data.set("names", entry.caption.names);
  data.set("date", entry.caption.date);
  for (const p of entry.left) data.append("left", p);
  for (const p of entry.right ?? []) data.append("right", p);
  return new Response(data, { headers });
}
