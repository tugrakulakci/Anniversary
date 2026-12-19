import { test, expect } from "@playwright/test";

test("İzin reddi ve galeri", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException("", "NotAllowedError");
    };
  });
  await page.goto("/hazirla");
  await page.getByText("Kamerayı aç").click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "Kameraya erişemedim",
  );
  const buffer = Buffer.from(
    await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 200;
      c.height = 100;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "red";
      ctx.fillRect(0, 0, 100, 100);
      ctx.fillStyle = "white";
      ctx.fillRect(100, 0, 100, 100);
      return c.toDataURL().split(",")[1];
    }),
    "base64",
  );
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "renk.png", mimeType: "image/png", buffer });
  await page.getByText("Kırpmayı onayla").click();
  const pic = page.getByAltText("Çekilen poz");
  await expect(pic).toBeVisible();
  const pixels = await pic.evaluate(async (el: HTMLImageElement) => {
    await el.decode();
    const c = document.createElement("canvas");
    c.width = c.height = 900;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(el, 0, 0);
    return [
      el.naturalWidth,
      ...ctx.getImageData(20, 20, 1, 1).data,
      ctx.getImageData(850, 20, 1, 1).data[0],
    ];
  });
  expect(pixels[0]).toBe(900);
  expect(pixels[1]).toBe(pixels[3]);
  expect(pixels[1]).toBeLessThan(pixels[5]);
});
test("Beklerken vazgeçilirse geç gelen kamera durur", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () =>
      new Promise((resolve) => {
        window.addEventListener("grant", () => {
          const track = {
            stop() {
              document.title = "Kapandı";
            },
          };
          resolve({ getTracks: () => [track] } as unknown as MediaStream);
        });
      });
  });
  await page.goto("/hazirla");
  await page.getByText("Kamerayı aç").click();
  await page.getByText("Vazgeç").click();
  await page.evaluate(() => window.dispatchEvent(new Event("grant")));
  await expect(page).toHaveTitle("Kapandı");
});
test("Sanal kamera, sayacı iptal ve kayıt", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 400;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 200, 400);
      ctx.fillStyle = "black";
      ctx.fillRect(200, 0, 200, 400);
      ctx.font = "40px serif";
      ctx.fillText("ABC", 15, 200);
      return canvas.captureStream(10);
    };
  });
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/hazirla");
  await page.getByLabel("3. kareyi seç").click();
  await page.getByRole("button", { name: "Seçili karede kamerayı aç" }).click();
  await expect(page.locator("video")).toBeVisible();
  const box = await page.locator("video").boundingBox();
  expect(box!.width).toBeGreaterThan(270);
  expect(box!.height).toBeCloseTo(box!.width, 1);
  await expect(page.locator(".shutter")).toBeEnabled();
  await expect(page.locator(".wordmark svg")).toBeVisible();
  await page.screenshot({ path: "test-results/kamera.png", fullPage: true });
  await page.getByRole("button", { name: "Fotoğraf çek" }).click();
  await page.getByText("İptal").click();
  await page.getByRole("button", { name: "Fotoğraf çek" }).click();
  const img = page.getByAltText("Çekilen poz");
  await expect(img).toBeVisible({ timeout: 7000 });
  expect(
    await img.evaluate(async (el: HTMLImageElement) => {
      await el.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 900;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(el, 0, 0);
      return [20, 880].map((x) => ctx.getImageData(x, 30, 1, 1).data[0]);
    }),
  ).toEqual([0, 255]);
});
