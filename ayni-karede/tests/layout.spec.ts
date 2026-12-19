import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [360, 640],
  [390, 844],
  [1440, 900],
]) {
  test("Şerit " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const checkFrames = async () => {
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
      for (const row of rows) {
        expect(row.gap).toBeCloseTo(6, 1);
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
  });
}
