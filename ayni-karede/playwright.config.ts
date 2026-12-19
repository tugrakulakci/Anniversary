import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3000";
export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  use: { baseURL, channel: "chrome" },
  webServer: {
    command: "npm run dev",
    url: baseURL,
    reuseExistingServer: true,
    env: { BOOTH_MODE: "demo" },
  },
});
