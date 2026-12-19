import assert from "node:assert/strict";
import sharp from "sharp";
export async function checkUI(browser, origin, password) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const guest = await browser.newPage({
    viewport: { width: 360, height: 640 },
  });
  for (const p of [page, guest]) p.setDefaultTimeout(9000);
  const click = (p, name) =>
    p.getByRole("button", { name, exact: true }).click();
  const photo = await sharp({
    create: { width: 900, height: 900, channels: 3, background: "#ababab" },
  })
    .jpeg()
    .toBuffer();
  async function upload(p) {
    await p.locator("input[type=file]").setInputFiles({
      name: "test.jpg",
      mimeType: "image/jpeg",
      buffer: photo,
    });
    await click(p, "Kırpmayı onayla");
    await click(p, "Bunu kullan");
    await p.getByText("Kaydediliyor…").waitFor({ state: "hidden" });
  }
  await page.goto(origin);
  assert.equal(await page.locator('input[type="password"]').count(), 0);
  await page.goto(origin + "/hazirla#" + password);
  await click(page, "Yeni şerit başlat");
  await upload(page);
  await page.getByText("02 / 04").waitFor();
  await page.reload();
  await page
    .getByText(/İkimiz · Taslak/)
    .first()
    .click();
  await page.getByText("02 / 04").waitFor();
  for (let i = 0; i < 3; i++) await upload(page);
  const created = page.waitForResponse((r) => r.url().endsWith("/invite"));
  await click(page, "Bağlantı oluştur");
  const { link } = await (await created).json();
  await page.getByText("Bağlantıyı kopyala").waitFor();
  await guest.goto(link);
  await guest.getByAltText("Sol poz 1").waitFor();
  assert.equal(new URL(guest.url()).hash, "");
  await upload(guest);
  await guest.reload();
  await guest.getByText("02 / 04").waitFor();
  for (let i = 0; i < 3; i++) await upload(guest);
  await click(guest, "Şeridi tamamla");
  await guest.getByText("Şeridi kaydet").waitFor();
  await page.bringToFront();
  await page.getByText("Şeridi kaydet").waitFor({ timeout: 18000 });
  await click(page, "Mektubunu aç");
  await page.getByText("other-letter").waitFor();
  await click(page, "Şeride dön");
  page.once("dialog", (dialog) => dialog.accept());
  await click(page, "Şeridi sil");
  await page.getByText("Yeni şerit başlat").waitFor();
  await page.close();
  await guest.close();
  console.log(
    "İkinci kişi başlattı. İki mobil tarayıcıda yenileme, devam, sonuç, mektup ve silme geçti.",
  );
}
