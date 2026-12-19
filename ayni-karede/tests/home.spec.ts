import { test, expect } from "@playwright/test";
test("Türkçe ana sayfa kamera istemez", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => {
      document.title = "İzin";
      return Promise.reject();
    };
  });
  await page.goto("/");
  await expect(page.getByText("Provaya başla")).toBeVisible();
  await expect(page).toHaveTitle("Aynı Karede");
});
