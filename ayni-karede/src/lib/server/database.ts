import "server-only";
import { Pool, type QueryResultRow } from "pg";
import { snapshot } from "./snapshot";
export type Connection = {
  sqlite: boolean;
  query: (
    statement: string,
    values?: unknown[],
  ) => Promise<{ rows: QueryResultRow[]; rowCount: number | null }>;
};

export function settings() {
  const {
    APP_ORIGIN: origin,
    DATABASE_URL: database,
    SESSION_SECRET: secret,
    CRON_SECRET: cron,
    OWNER_PASSWORD: password,
    PARTNER_PASSWORD: partner,
    RETENTION_DAYS: days = "30",
  } = process.env;
  const publicBooth = process.env.BOOTH_ACCESS === "public";
  if (
    process.env.BOOTH_MODE !== "live" ||
    !origin ||
    (!database &&
      !(
        process.env.BOOTH_STORAGE === "private-blob" &&
        process.env.BLOB_READ_WRITE_TOKEN
      )) ||
    !secret ||
    !cron ||
    (publicBooth && !!database) ||
    new URL(origin).origin !== origin ||
    (!origin.startsWith("https://") &&
      !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) ||
    (database && new URL(database).username !== "booth_app") ||
    secret.length < 32 ||
    cron.length < 32 ||
    secret === cron ||
    (!publicBooth &&
      (!password ||
        !partner ||
        password.length < 12 ||
        partner.length < 12 ||
        new Set([secret, cron, password, partner]).size !== 4)) ||
    !/^[1-9]\d{0,3}$/.test(days)
  )
    throw Error("Eksik ayar");
  return {
    publicBooth,
    origin,
    database,
    secret,
    cron,
    password,
    partner,
    days: Number(days),
  };
}

let pool: Pool | undefined;
export async function transaction<T>(action: (db: Connection) => Promise<T>) {
  if (!settings().database) return snapshot(action);
  if (!pool) {
    pool = new Pool({
      connectionString: settings().database,
      max: 4,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 15000,
      allowExitOnIdle: true,
    });
    pool.on("error", () => console.error("Veritabanı bağlantısı kesildi."));
  }
  const db = await pool.connect();
  let discard = false;
  try {
    await db.query("BEGIN");
    const result = await action({
      sqlite: false,
      query: (sql, values) => db.query(sql, values),
    });
    await db.query("COMMIT");
    return result;
  } catch (e) {
    try {
      await db.query("ROLLBACK");
    } catch {
      discard = true;
    }
    throw e;
  } finally {
    db.release(discard);
  }
}
