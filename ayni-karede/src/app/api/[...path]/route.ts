import { cleanup, purgeExpired } from "@/lib/server/cleanup";
import { NextRequest, NextResponse } from "next/server";
import { settings } from "@/lib/server/database";
import {
  check,
  clear,
  exchange,
  Failure,
  identity,
  login,
  startVisitor,
  ok,
} from "@/lib/server/auth";
import { booth, collection } from "@/lib/server/booths";
export const runtime = "nodejs";
async function dispatch(req: NextRequest) {
  const { origin } = settings();
  const path = req.nextUrl.pathname.slice(5);
  if (path === "cron/cleanup" && req.method === "GET") return cleanup(req);
  check(req.headers.get("host") === new URL(origin).host, 403);
  if (req.method !== "GET") {
    check(req.headers.get("origin") === origin, 403);
    const size = Number(req.headers.get("content-length"));
    check(
      Number.isSafeInteger(size) &&
        size >= 0 &&
        size <= (req.method === "PUT" ? 2097152 : 8192),
      413,
    );
  }
  if (req.method === "POST") {
    if (path === "visitor/start") return startVisitor();
    if (path === "owner/login") return login(req);
    if (path === "invite/exchange") return exchange(req);
    if (path === "logout") return clear(clear(ok(), "owner"), "guest");
  }
  const user = await identity(req);
  if (req.method === "GET" && path === "current" && user.role === "owner")
    return ok({ role: user.role });
  if (path === "booths") return collection(req.method, user);
  if (path === "current" && user.role === "guest" && req.method === "GET")
    return booth(req, "booths/" + user.id, user);
  const response = await booth(req, path, user);
  if (req.method === "DELETE" && process.env.BOOTH_STORAGE === "private-blob")
    await purgeExpired().catch(() =>
      console.error("Temizlik günlük görevde yeniden denenecek."),
    );
  return response;
}
async function handle(req: NextRequest) {
  let response: NextResponse;
  try {
    response = await dispatch(req);
  } catch (error) {
    response = NextResponse.json(
      { error: true },
      { status: error instanceof Failure ? error.status : 503 },
    );
    if (req.nextUrl.pathname === "/api/owner/login" && response.status === 401)
      clear(response, "owner");
    if (
      req.nextUrl.pathname === "/api/invite/exchange" &&
      response.status === 403
    )
      clear(response, "guest");
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Content-Type-Options", "nosniff");
  return response;
}
export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
