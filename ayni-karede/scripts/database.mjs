import EmbeddedPostgres from "embedded-postgres";
import { randomBytes } from "node:crypto";
import { mkdtemp, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import pg from "pg";
const random = () => randomBytes(32).toString("hex");
export async function testDatabase(run) {
  const port = 55000 + Math.floor(Math.random() * 8000);
  const postgres = new EmbeddedPostgres({
    databaseDir: await mkdtemp(join(tmpdir(), "duet-")),
    port,
    password: random(),
    persistent: false,
    authMethod: "scram-sha-256",
    postgresFlags: ["-h", "127.0.0.1", "-k", "/tmp"],
    onLog: () => {},
  });
  await postgres.initialise();
  await postgres.start();
  const admin = postgres.getPgClient();
  try {
    await admin.connect();
    const password = random();
    await admin.query(
      "CREATE ROLE booth_app LOGIN PASSWORD '" + password + "'",
    );
    const database =
      "postgresql://booth_app:" + password + "@127.0.0.1:" + port + "/postgres";
    const files = (await readdir("db/migrations"))
      .filter((file) => file.endsWith(".sql"))
      .sort();
    for (const file of files)
      await admin.query(await readFile("db/migrations/" + file, "utf8"));
    const app = new pg.Client({ connectionString: database });
    await app.connect();
    try {
      assert.equal(
        (await app.query("SELECT current_user")).rows[0].current_user,
        "booth_app",
      );
      console.log("PostgreSQL · booth_app", files);
      await run({
        app,
        admin,
        env: {
          DATABASE_URL: database,
          BOOTH_MODE: "live",
          OWNER_PASSWORD: random(),
          PARTNER_PASSWORD: random(),
          SESSION_SECRET: random(),
          CRON_SECRET: random(),
          RETENTION_DAYS: "30",
        },
      });
    } finally {
      await app.end();
    }
  } finally {
    await admin.end();
    await postgres.stop();
  }
}
