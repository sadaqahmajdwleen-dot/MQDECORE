import { expect, test } from "@playwright/test";
import { openSettled, PAGES } from "./pages";

for (const { name, path } of PAGES) {
  test(`visual: ${name}`, async ({ page }) => {
    await openSettled(page, path);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      animations: "disabled",
      maxDiffPixelRatio: 0.005,
      timeout: 15_000,
    });
  });
}
