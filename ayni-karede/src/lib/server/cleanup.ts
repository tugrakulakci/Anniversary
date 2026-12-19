import { sweep } from "./snapshot";
import "server-only";
import { check, ok, same } from "./auth";
import { transaction, settings } from "./database";

export async function cleanup(request: Request) {
  check(
    same(
      request.headers.get("authorization") ?? "",
      "Bearer " + settings().cron,
    ),
    401,
  );
  return purgeExpired();
}
export async function purgeExpired() {
  return transaction(async (db) => {
    if (!db.sqlite) {
      const lock = await db.query(
        "select pg_try_advisory_xact_lock(7419331) as acquired",
      );
      if (!lock.rows[0].acquired) return ok({ busy: true });
    }
    const result = await db.query(`delete from booth_sessions
 where (expires_at<=now() or status='revoked') and id in
 (select id from booth_sessions where expires_at<=now() or status='revoked'
 order by expires_at limit 50 ${db.sqlite ? "" : "for update skip locked"})`);
    const attempts = await db.query(
      "delete from booth_attempts where until_at<=now()",
    );
    if (db.sqlite) await sweep(db);
    return ok({ removed: result.rowCount, attempts: attempts.rowCount });
  });
}
