import "server-only";
import { SignJWT, jwtVerify } from "jose";
import {
  randomUUID,
  createHash,
  createHmac,
  timingSafeEqual,
} from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { settings, transaction } from "./database";

export const hash = (input: string) =>
  createHash("sha256").update(input).digest("hex");
export const same = (a: string, b: string) =>
  timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
export class Failure extends Error {
  constructor(readonly status: number) {
    super();
  }
}
export function check(condition: unknown, status = 400): asserts condition {
  if (!condition) throw new Failure(status);
}
export const ok = (data: unknown = {}) => NextResponse.json(data);
export type Identity =
  | { role: "owner"; person: number | string }
  | { role: "guest"; id: string; version: number };
const cookieName = (role: string) => "duet_" + role;
const signingKey = () => new TextEncoder().encode(settings().secret);
export function clear(response: NextResponse, role: string) {
  response.cookies.set(cookieName(role), "", {
    path: "/",
    maxAge: 0,
    httpOnly: true,
    sameSite: "lax",
    secure: settings().origin.startsWith("https:"),
  });
  return response;
}
async function sign(res: NextResponse, identity: Identity, seconds: number) {
  const token = await new SignJWT({ ...identity })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + seconds)
    .sign(signingKey());
  res.cookies.set(cookieName(identity.role), token, {
    httpOnly: true,
    secure: settings().origin.startsWith("https:"),
    sameSite: "lax",
    path: "/",
    maxAge: seconds,
  });
  return res;
}
export async function identity(req: NextRequest) {
  const role = req.headers.get("x-role");
  check(role === "owner" || role === "guest", 401);
  const token = req.cookies.get(cookieName(role))?.value;
  check(token, 401);
  const signed = await jwtVerify(token, signingKey(), {
    algorithms: ["HS256"],
  }).catch(() => null);
  check(signed?.payload.role === role, 401);
  return signed.payload as Identity;
}

export async function startVisitor() {
  check(settings().publicBooth, 404);
  return sign(ok(), { role: "owner", person: randomUUID() }, 7 * 86400);
}
export async function login(req: NextRequest) {
  const { secret, password, partner } = settings();
  check(!settings().publicBooth && password && partner, 404);
  const ip =
    process.env.VERCEL === "1"
      ? req.headers.get("x-vercel-forwarded-for") || "unknown"
      : "local";
  const fingerprint = createHmac("sha256", secret).update(ip).digest("hex");
  const input = await req.text();
  const person = await transaction(async (db) => {
    const {
      rows: [attempt],
    } = await db.query(
      `insert into booth_attempts values($1,1,$2)
 on conflict(fingerprint) do update set failures=case when booth_attempts.until_at<=now() then 1 else booth_attempts.failures+1 end,
 until_at=case when booth_attempts.until_at<=now() then excluded.until_at else booth_attempts.until_at end returning failures`,
      [fingerprint, new Date(Date.now() + 900000).toISOString()],
    );
    if (attempt.failures > 5) return -1;
    const first = same(input, password),
      second = same(input, partner);
    if (!first && !second) return 0;
    await db.query("delete from booth_attempts where fingerprint=$1", [
      fingerprint,
    ]);
    return first ? 1 : 2;
  });
  check(person !== -1, 429);
  check(person, 401);
  return sign(ok(), { role: "owner", person }, 12 * 3600);
}
export async function exchange(req: NextRequest) {
  const key = await req.text();
  check(/^[a-zA-Z0-9_-]{43}$/.test(key), 403);
  const {
    rows: [row],
  } = await transaction((db) =>
    db.query(
      `select id,invite_version,expires_at from booth_sessions
 where invite_hash=$1 and status in ('invited','completed') and expires_at>now()`,
      [hash(key)],
    ),
  );
  check(row, 403);
  const ttl = Math.min(
    86400,
    Math.floor((new Date(row.expires_at).getTime() - Date.now()) / 1000),
  );
  check(ttl > 0, 403);
  return sign(
    ok({ id: row.id }),
    { role: "guest", id: row.id, version: row.invite_version },
    ttl,
  );
}
