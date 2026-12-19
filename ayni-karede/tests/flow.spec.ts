import { test, expect } from "@playwright/test";
test("İki rol ve tekrar çekim", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/hazirla");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const sample = async () => {
    await click("Örnek poz");
    await click("Bunu kullan");
  };
  for (const side of ["left", "right"]) {
    for (let i = 0; i < 4; i++) {
      if (side === "right" && i === 1)
        await page.screenshot({ path: "test-results/ikinci.png" });
      if (i === 3) {
        await click("Örnek poz");
        await page.getByText("Bunu kullan").evaluate((el) => {
          (el as HTMLElement).click();
          (el as HTMLElement).click();
        });
      } else await sample();
    }
    await expect(page.getByText("Son bir bakış")).toBeVisible();
    await click("2. pozu yenile");
    await click("Örnek poz");
    await click("Tekrar çek");
    await sample();
    await expect(page.locator("nav button")).toHaveCount(4);
    await expect(page.getByText(/En çok üçüncü/)).toHaveCount(0);
    if (side === "left") {
      await click("Davet oluştur");
      await click("Zarfı aç");
    } else {
      await page.screenshot({
        path: "test-results/kontrol.png",
        fullPage: true,
      });
      await click("Şeridi tamamla");
    }
  }
  await expect(page.getByText("Artık aynı karedeyiz.")).toBeVisible();
});
