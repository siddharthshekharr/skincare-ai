import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60000,
  testMatch: "capture_screenshots.spec.ts",
});
