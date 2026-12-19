import { test, expect } from "@playwright/test";
test("Türkçe ana sayfa kamera istemez", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => {
      document.title = "İzin";
      return Promise.reject();
    };
  });
  await page.goto("/");
  await expect(page.getByText("Kamerayı aç")).toBeVisible();
  await expect(page.getByRole("heading", { name: /^duet$/i })).toBeVisible();
  await expect(page).toHaveTitle("Duet");
});
