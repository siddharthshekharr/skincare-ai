/**
 * Playwright script to capture high-quality screenshots from the deployed
 * Skincare AI web application for inclusion in the academic report.
 *
 * Usage: cd frontend && npx playwright test e2e/capture_screenshots.spec.ts
 */
import { test } from "@playwright/test";
import path from "path";

const BASE_URL = "https://skincare-ai-mu.vercel.app";
const OUTPUT_DIR = path.resolve(__dirname, "../../../");
const FIXTURE_IMG = path.resolve(__dirname, "fixtures/test-skin.jpg");

test.use({
  viewport: { width: 1280, height: 800 },
  colorScheme: "light",
});

test("capture all web app screenshots", async ({ page }) => {
  // 1. Landing page
  await page.goto(BASE_URL);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1000);
  await page.screenshot({
    path: path.join(OUTPUT_DIR, "webapp_landing.png"),
    fullPage: false,
  });
  console.log("1/6  webapp_landing.png");

  // 2. Upload image + preview
  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles(FIXTURE_IMG);
  await page.waitForTimeout(800);
  await page.screenshot({
    path: path.join(OUTPUT_DIR, "webapp_upload.png"),
    fullPage: false,
  });
  console.log("2/6  webapp_upload.png");

  // 3. Click Analyze and wait for result
  await page.click('button:has-text("Analyze My Skin")');
  await page.waitForSelector('[data-testid="confidence-bar"]', {
    timeout: 30000,
  });
  await page.waitForTimeout(1500);
  await page.screenshot({
    path: path.join(OUTPUT_DIR, "webapp_result.png"),
    fullPage: false,
  });
  console.log("3/6  webapp_result.png");

  // 4. Morning routine tab
  const morningTab = page.locator('button:has-text("Morning Routine")');
  await morningTab.scrollIntoViewIfNeeded();
  await morningTab.click();
  await page.waitForTimeout(500);
  await page.screenshot({
    path: path.join(OUTPUT_DIR, "webapp_morning.png"),
    fullPage: false,
  });
  console.log("4/6  webapp_morning.png");

  // 5. Night routine tab + scroll to show Do's/Don'ts
  const nightTab = page.locator('button:has-text("Night Routine")');
  await nightTab.click();
  await page.waitForTimeout(500);
  await page.evaluate(() => window.scrollBy(0, 400));
  await page.waitForTimeout(400);
  await page.screenshot({
    path: path.join(OUTPUT_DIR, "webapp_night.png"),
    fullPage: false,
  });
  console.log("5/6  webapp_night.png");

  // 6. Dark mode view
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  const themeToggle = page.locator('button[aria-label="Toggle dark mode"]');
  await themeToggle.click();
  await page.waitForTimeout(600);
  const confidenceBar = page.locator('[data-testid="confidence-bar"]');
  await confidenceBar.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({
    path: path.join(OUTPUT_DIR, "webapp_dark.png"),
    fullPage: false,
  });
  console.log("6/6  webapp_dark.png");
});
