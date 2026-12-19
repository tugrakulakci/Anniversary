import { test, expect } from "@playwright/test";
test("İki rol ve tekrar çekim", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/hazirla");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const sample = async () => {
    await click("Örnek kare");
    await click("Bunu kullan");
  };
  for (const side of ["left", "right"]) {
    for (let i = 0; i < 4; i++) {
      if (side === "right" && i === 1)
        await page.screenshot({ path: "test-results/ikinci.png" });
      if (i === 3) {
        await click("Örnek kare");
        await page.getByText("Bunu kullan").evaluate((el) => {
          (el as HTMLElement).click();
          (el as HTMLElement).click();
        });
      } else await sample();
    }
    await expect(page.getByText("Son kontrol")).toBeVisible();
    await click("2. kareyi yenile");
    await click("Örnek kare");
    await click("Tekrar çek");
    await sample();
    await expect(page.locator("button.pair")).toHaveCount(4);
    await expect(page.getByText(/Ayrı yerlerde/)).toHaveCount(0);
    if (side === "left") {
      await click("Davet oluştur");
      await click("Davetli görünümüne geç");
    } else {
      await expect(page.locator("button.pair img")).toHaveCount(8);
      await page
        .locator("button.pair img")
        .evaluateAll((images) =>
          Promise.all(images.map((img) => (img as HTMLImageElement).decode())),
        );
      await page.screenshot({
        path: "test-results/kontrol.png",
        fullPage: true,
      });
      await click("Şeridi tamamla");
    }
  }
  await expect(page.getByText("İkimiz")).toBeVisible();
  await expect(page.locator(".strip img")).toHaveCount(8);
  expect(
    await page
      .locator(".strip img")
      .evaluateAll((imgs) => imgs.map((img) => img.getAttribute("alt"))),
  ).toEqual(["L1", "R1", "L2", "R2", "L3", "R3", "L4", "R4"]);
  await click("Mektubunu aç");
  await expect(page.getByText(/Ayrı yerlerde/)).toBeVisible();
  await page.screenshot({ path: "test-results/mektup.png", fullPage: true });
  await click("Şeride dön");
  await click("Başa dön");
  await expect(page.getByText("01 / 04")).toBeVisible();
  await sample();
  await page.reload();
  await expect(page.getByText("01 / 04")).toBeVisible();
});
