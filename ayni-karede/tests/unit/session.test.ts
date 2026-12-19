import { test, expect } from "vitest";
import { demo } from "../../src/lib/booth/session";
test("dört poz, başarısız yenileme, kilitler ve sıfırlama", async () => {
  const b = demo();
  for (const side of ["left", "right"] as const) {
    for (const i of [2, 0, 1]) await b.save(side, i, new Blob([String(i)]));
    expect(side === "left" ? b.invite : b.complete).toThrow();
    await b.save(side, 3, new Blob(["3"]));
    await expect(b.save(side, 1, new Blob())).rejects.toThrow();
    expect(await b.status()[side][1]?.text()).toBe("1");
    await b.save(side, 1, new Blob(["yeni"]));
    expect(await Promise.all(b.status()[side].map((p) => p!.text()))).toEqual([
      "0",
      "yeni",
      "2",
      "3",
    ]);
    if (side === "left") {
      b.invite();
      b.open();
    } else b.complete();
    await expect(b.save(side, 0, new Blob(["x"]))).rejects.toThrow();
  }
  expect(b.remove().left.every((x) => !x)).toBe(true);
  expect(b.create().phase).toBe("draft");
});
