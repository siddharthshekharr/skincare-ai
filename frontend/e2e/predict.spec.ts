import { test, expect } from "@playwright/test";
import path from "path";

test("upload image and see result card", async ({ page }) => {
  await page.goto("/");

  // Verify hero renders
  await expect(page.locator("h1")).toContainText("Skincare AI");

  // Upload a fixture image
  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles(
    path.join(__dirname, "fixtures", "test-skin.jpg")
  );

  // Wait for preview
  await expect(page.locator('img[alt="Preview"]')).toBeVisible();

  // Click analyze
  await page.click('button:has-text("Analyze My Skin")');

  // Wait for result card (with timeout for API call)
  await expect(page.locator("text=/Skin/i").first()).toBeVisible({
    timeout: 30000,
  });

  // Verify routine tabs
  await expect(page.locator("text=Morning Routine")).toBeVisible();
  await expect(page.locator("text=Night Routine")).toBeVisible();
});
