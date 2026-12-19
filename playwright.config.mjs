import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4331";
export default defineConfig({
  testDir: "tests",
  forbidOnly: !!process.env.CI,
  use: {
    baseURL, reducedMotion: "reduce",
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
  webServer: { command: "astro preview --ignore-lock --host 127.0.0.1 --port 4331", url: baseURL },
});
