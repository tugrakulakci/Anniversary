import { checkUI } from "./browser.mjs";
import { testDatabase } from "./database.mjs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";
import sharp from "sharp";
import { chromium } from "@playwright/test";
await testDatabase(async ({ app, env }) => {
  const port = "42173";
  const origin = "http://127.0.0.1:" + port;
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        ...env,
        APP_ORIGIN: origin,
        LETTER: "only-in-result",
        PARTNER_LETTER: "other-letter",
      },
    },
  );
  try {
    for (let i = 0; i < 80; i++) {
      if (server.exitCode !== null) throw Error("Sunucu çalışmadı");
      if (
        await fetch(origin)
          .then(() => true)
          .catch(() => false)
      )
        break;
      await wait(150);
    }
    const browser = await chromium.launch({ channel: "chrome" });
    try {
      const user = async (role = "owner") =>
        browser.newContext({
          baseURL: origin,
          extraHTTPHeaders: { origin, "x-role": role },
        });
      const a = await user(),
        b = await user(),
        g = await user("guest");
      async function call(
        context,
        url,
        status = 200,
        data,
        method = data === undefined ? "GET" : "POST",
        headers = {},
      ) {
        const response = await context.request.fetch("/api/" + url, {
          data,
          method,
          headers,
        });
        assert.equal(
          response.status(),
          status,
          method + " " + url + " got " + response.status(),
        );
        assert.match(response.headers()["cache-control"], /no-store/);
        return response;
      }
      const login = "owner/login";
      await call(a, "booths", 401);
      await call(a, login, 403, env.OWNER_PASSWORD, "POST", {
        origin: "https://wrong.invalid",
      });
      for (let i = 0; i < 5; i++) await call(a, login, 401, "wrong");
      await call(a, login, 429, env.OWNER_PASSWORD);
      await app.query(
        "update booth_attempts set until_at=now()-interval '1 second'",
      );
      await call(a, login, 200, env.OWNER_PASSWORD);
      await call(b, login, 200, env.PARTNER_PASSWORD);
      const create = async (c) =>
        "booths/" + (await (await call(c, "booths", 200, "")).json()).id;
      const base = await create(a),
        other = await create(b);
      await call(b, base, 403);
      await call(a, other, 403);
      const rev = (n) => ({ "x-revision": String(n) });
      const post = (c, action, n, status = 200) =>
        call(c, base + "/" + action, status, "", "POST", rev(n));
      const photo = await sharp({
        create: { width: 900, height: 900, channels: 3, background: "#ccaaaa" },
      })
        .jpeg()
        .toBuffer();
      const put = (
        c,
        p,
        n,
        status = 200,
        id = crypto.randomUUID(),
        data = photo,
      ) =>
        call(c, base + "/photos/" + p, status, data, "PUT", {
          ...rev(n),
          "x-request-id": id,
        });
      await put(a, 1, 0, 415, crypto.randomUUID(), Buffer.from("wrong"));
      const id = crypto.randomUUID();
      await put(a, 1, 0, 200, id);
      await put(a, 1, 0, 200, id);
      await put(a, 2, 0, 409);
      await put(a, 2, 1);
      await put(a, 3, 2);
      await post(a, "invite", 3, 409);
      await put(a, 4, 3);
      const invite = await a.request.post("/api/" + base + "/invite", {
        headers: rev(4),
        multipart: { names: "Test", date: "2024-02-29" },
      });
      assert.equal(invite.status(), 200);
      const key = (await invite.json()).link.split("#")[1];
      const exchange = "invite/exchange";
      await call(g, exchange, 200, key);
      await call(g, base + "/letter", 403);
      await call(g, other, 403);
      await put(a, 1, 5, 409);
      await put(g, 1, 5);
      await call(a, base + "/photos/right/1", 403);
      assert.doesNotMatch(
        await (await call(a, base)).text(),
        /only-in-result|invite_hash|jpeg/,
      );
      const next = (await (await post(a, "invite", 6)).json()).link.split(
        "#",
      )[1];
      await call(g, "current", 403);
      await call(g, exchange, 403, key);
      await call(g, exchange, 200, next);
      await call(g, base + "/photos/right/1");
      await put(g, 2, 7);
      await put(g, 3, 8);
      await post(g, "complete", 9, 409);
      await put(g, 4, 9);
      await post(g, "complete", 10);
      await post(g, "complete", 10);
      await put(g, 1, 11, 409);
      assert.equal(
        (await (await call(a, base + "/letter")).json()).text,
        "only-in-result",
      );
      await call(a, base + "/photos/right/4");
      await call(g, base, 403, undefined, "DELETE", rev(11));
      await call(a, base, 200, undefined, "DELETE", rev(11));
      await call(g, base, 404);
      await app.query(
        "update booth_sessions set created_at=now()-interval '2 days',expires_at=now()-interval '1 day' where id=$1",
        [other.split("/")[1]],
      );
      await call(b, other, 404);
      await call(a, "cron/cleanup", 401);
      const clean = async () =>
        (
          await call(a, "cron/cleanup", 200, undefined, "GET", {
            authorization: "Bearer " + env.CRON_SECRET,
          })
        ).json();
      assert.equal((await clean()).removed, 2);
      assert.equal((await clean()).removed, 0);
      assert.equal(
        (await app.query("select count(*)::int as n from booth_photos")).rows[0]
          .n,
        0,
      );
      console.log("Korunan temizlik ve tekrar çalıştırma geçti.");
      await checkUI(browser, origin, env.PARTNER_PASSWORD);
      console.log(
        "İki parola, ayrı taslaklar, sayaç, 8 yükleme, kilit, tekrar, davet yenileme, süre ve silme geçti.",
      );
    } finally {
      await browser.close();
    }
  } finally {
    if (server.exitCode === null) {
      server.kill();
      await once(server, "exit");
    }
  }
});
