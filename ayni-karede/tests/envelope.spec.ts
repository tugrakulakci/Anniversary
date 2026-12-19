import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [360, 640],
  [390, 844],
  [1440, 900],
]) {
  test("Zarf " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({
      reducedMotion: width === 360 ? "reduce" : "no-preference",
    });
    await page.goto("/davet");
    const button = page.getByRole("button", { name: "Zarfı aç" });
    await expect(button).toBeInViewport({ ratio: 1 });
    const boxes = await Promise.all(
      [".envelope", "h1", "main button"].map((s) =>
        page.locator(s).boundingBox(),
      ),
    );
    for (const [i, b] of boxes.entries()) {
      expect(b!.x).toBeGreaterThanOrEqual(0);
      expect(b!.x + b!.width).toBeLessThanOrEqual(width);
      if (i)
        expect(b!.y).toBeGreaterThan(boxes[i - 1]!.y + boxes[i - 1]!.height);
    }
    await page.screenshot({ path: "test-results/zarf" + width + ".png" });
    await button.click();
    await expect(page.getByText("Kamerayı aç")).toBeVisible();
    await expect(page.locator("video")).toHaveCount(0);
  });
}
