import sharp from "sharp";
import { test, expect } from "@playwright/test";
test("İki rol ve tekrar çekim", async ({ page: owner, browser }) => {
  let page = owner;
  const guest = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => {} },
    });
  });
  await page.goto("/hazirla");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const sample = async () => {
    await click("Örnek kare");
    await click("Bunu kullan");
  };
  for (const side of ["left", "right"]) {
    for (let i = 0; i < 4; i++) {
      if (side === "right" && i === 1) {
        await page
          .locator(".pair img")
          .evaluateAll((imgs) =>
            Promise.all(imgs.map((el) => (el as HTMLImageElement).decode())),
          );
        await page.screenshot({ path: "test-results/ikinci.png" });
      }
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
      await click("Bağlantı oluştur");
      await expect(page.getByText("Yeni sekmede aç")).toBeVisible();
      await click("Bağlantıyı kopyala");
      await expect(page.getByRole("status")).toHaveText("Bağlantı kopyalandı.");
      const link = await page.getByText("Yeni sekmede aç").getAttribute("href");
      page = guest;
      await page.goto(link!);
      await expect(page.locator(".pair img")).toHaveCount(4);
      expect(new URL(page.url()).hash).toBe("");
      await page.getByLabel("3. kareyi seç").click();
      await expect(page.getByText("03 / 04")).toBeVisible();
      await page.getByLabel("1. kareyi seç").click();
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
  for (const pair of await page.locator(".strip .pair").all()) {
    await expect(pair).toHaveCSS("column-gap", "0px");
  }
  expect(
    await page
      .locator(".strip img")
      .evaluateAll((imgs) => imgs.map((img) => img.getAttribute("alt"))),
  ).toEqual(["L1", "R1", "L2", "R2", "L3", "R3", "L4", "R4"]);
  await expect(guest.locator(".first-half")).toHaveCSS(
    "animation-name",
    "none",
  );
  await guest.screenshot({ path: "test-results/final.png", fullPage: true });
  await owner.bringToFront();
  await expect(owner.locator(".strip img")).toHaveCount(8, { timeout: 12000 });
  await expect(owner.locator(".first-half")).toHaveCSS(
    "animation-name",
    "join",
  );
  await owner.locator(".second-half").evaluate(async (el) => {
    await Promise.all(
      el.getAnimations().map((animation) => animation.finished),
    );
  });
  await expect(owner.locator(".first-half")).toHaveCSS(
    "transform",
    "matrix(1, 0, 0, 1, 0, 0)",
  );
  await guest.bringToFront();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    click("Şeridi kaydet"),
  ]);
  expect(file.suggestedFilename()).toBe("duet.png");
  const bytes = await (
    await import("node:fs/promises")
  ).readFile(await file.path());
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([
    1920, 4020,
  ]);
  const center = await sharp(bytes)
    .extract({ left: 959, top: 60, width: 2, height: 3660 })
    .greyscale()
    .raw()
    .toBuffer();
  for (let row = 0; row < 4; row++) {
    const start = row * 920 * 2;
    const end = start + 900 * 2;
    expect(center.subarray(start, end).every((value) => value < 255)).toBe(
      true,
    );
    if (row < 3) {
      expect(
        center.subarray(end, end + 40).every((value) => value === 255),
      ).toBe(true);
    }
  }
  await click("Mektubunu aç");
  await expect(page.getByText(/Ayrı yerlerde/)).toBeVisible();
  await page.screenshot({ path: "test-results/mektup.png", fullPage: true });
  await click("Şeride dön");
  await click("Başa dön");
  await expect(page.getByText("01 / 04")).toBeVisible();
  await sample();
  await expect(
    page.getByText("Sayfayı yenilersen çekimlerin silinir."),
  ).toBeVisible();
  const prompt = page.waitForEvent("dialog");
  const reload = page.reload();
  const dialog = await prompt;
  expect(dialog.type()).toBe("beforeunload");
  await dialog.accept();
  await reload;
  await expect(page.getByText("01 / 04")).toBeVisible();
});
