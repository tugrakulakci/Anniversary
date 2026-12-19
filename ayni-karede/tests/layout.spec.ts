import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [360, 640],
  [390, 844],
  [1440, 900],
]) {
  test("Şerit " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const checkFrames = async (joined = 0) => {
      const rows = await page.locator(".pair").evaluateAll((pairs) =>
        pairs.map((pair) => {
          const [left, right] = Array.from(pair.children, (child) =>
            child.getBoundingClientRect(),
          );
          return {
            gap: right.left - left.right,
            ratio: left.width / left.height,
          };
        }),
      );
      expect(rows).toHaveLength(4);
      for (const [index, row] of rows.entries()) {
        expect(row.gap).toBeCloseTo(index < joined ? 0 : 6, 1);
        expect(row.ratio).toBeCloseTo(1, 2);
      }
    };
    await page.goto("/");
    await expect(page.locator(".duet-mark path")).toHaveCount(2);
    await expect(page.locator(".wordmark svg")).toBeVisible();
    await checkFrames();
    await page.screenshot({
      path: "test-results/home" + width + ".png",
      fullPage: true,
    });
    await page.goto("/davet?ornek=1");
    await expect(page.getByText("Kamerayı aç")).toBeVisible();
    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.locator(".pair img")).toHaveCount(4);
    await expect(page.locator(".pair")).toHaveCount(4);
    await expect(page.getByText(/kalp|gülümse|taklit|yaklaş/i)).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await checkFrames();
    await page.screenshot({
      path: "test-results/strip" + width + ".png",
      fullPage: true,
    });
    await page.getByText("Örnek kare").click();
    await expect(page.getByAltText("Çekilen poz")).toBeVisible();
    await checkFrames(1);
    await expect(page.locator(".wordmark svg")).toBeVisible();
    await expect(page.getByAltText("Sol poz 1")).toBeVisible();
    await page.screenshot({
      path: "test-results/preview" + width + ".png",
      fullPage: true,
    });
    await page.getByText("Tekrar çek").click();
    await checkFrames();
    await page.getByText("Örnek kare").click();
    await page.getByText("Bunu kullan").click();
    await expect(page.getByText("02 / 04")).toBeVisible();
    await expect(page.locator(".returning")).toHaveCount(0);
    await checkFrames(1);
  });
}

for (const [width, height] of [
  [360, 640],
  [1440, 900],
]) {
  test("Baskı ve boş tarih " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/davet?ornek=1");
    for (let i = 0; i < 4; i++) {
      await page.getByText("Örnek kare").click();
      await page.getByText("Bunu kullan").click();
    }
    await page.getByText("Şeridi tamamla").click();
    const sheet = page.getByAltText("Dört karelik fotoğraf şeridi · İkimiz", {
      exact: true,
    });
    await expect(sheet).toBeVisible();
    await page.mouse.move(0, 0);
    const box = await sheet.boundingBox();
    expect(box!.width / box!.height).toBeCloseTo(1920 / 4020, 2);
    expect(box!.x + box!.width / 2).toBeCloseTo(width / 2, 0);
    await expect(page.getByText("Şeridi kaydet")).toBeInViewport({ ratio: 1 });
    await expect(page.getByText("Başa dön")).toBeInViewport({ ratio: 1 });
    await page.screenshot({
      path: "test-results/baski" + width + ".png",
      fullPage: true,
    });
  });
}
