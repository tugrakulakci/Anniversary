import { testDatabase } from "./database.mjs";
import assert from "node:assert/strict";
await testDatabase(async ({ app }) => {
  const id = (
    await app.query(
      "insert into booth_sessions(creator,expires_at) values(1,now()+interval '1 day') returning id",
    )
  ).rows[0].id;
  const insert = (side, position, size = 1) =>
    app.query(
      "insert into booth_photos(session_id,side,position,jpeg,request_id) values($1,$2,$3,$4,gen_random_uuid())",
      [id, side, position, Buffer.alloc(size)],
    );
  await insert("left", 1);
  await assert.rejects(insert("left", 1), { code: "23505" });
  for (const args of [
    ["left", 0],
    ["right", 5],
    ["both", 2],
    ["left", 2, 524289],
  ])
    await assert.rejects(insert(...args), { code: "23514" });
  await assert.rejects(
    app.query("alter table booth_sessions add column owner_test text"),
    { code: "42501" },
  );
  await app.query("delete from booth_sessions where id=$1", [id]);
  assert.equal(
    (await app.query("select position from booth_photos")).rowCount,
    0,
  );
  console.log("Kısıtlar, uygulama yetkisi ve bağlı silme geçti.");
});
