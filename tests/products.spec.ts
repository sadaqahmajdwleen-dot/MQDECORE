import { expect, test, type Page } from "@playwright/test";

const cards = (page: Page) => page.getByRole("region", { name: "Products", exact: true }).getByRole("article");
const status = (page: Page) => page.getByRole("region", { name: "Products", exact: true }).getByRole("status");
const filters = (page: Page) => page.getByRole("complementary", { name: "Product filters" });

/** Filters sit behind a button below the desktop layout. */
async function openFilters(page: Page) {
  const toggle = filters(page).getByRole("button", { name: "Filter Products" });
  if (await toggle.isVisible()) await toggle.click();
}
const shownPrices = async (page: Page) =>
  (await cards(page).allInnerTexts()).map((text) => Number(text.match(/\$([\d,.]+)/)?.[1].replace(",", "") ?? NaN));

test.beforeEach(async ({ page }) => {
  // The first /api/shop answer means React is running; clicks before that are lost.
  const ready = page.waitForResponse((response) => response.url().endsWith("/api/shop"));
  await page.goto("/products");
  await ready;
  await expect(cards(page)).toHaveCount(12);
});

test("search filters instantly, can be cleared, and finds categories", async ({ page }) => {
  const search = page.getByRole("searchbox");
  await search.fill("gold ribbon");
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).getByRole("heading")).toHaveText("Gold Ribbon");
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toBeFocused();
  await expect(cards(page)).toHaveCount(12);
  await search.fill("LED mirrors");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(status(page)).toContainText("for “LED mirrors”");
  await search.fill("zzzz");
  await expect(page.getByText("No products match your filters")).toBeVisible();
});

test("category cards, sidebar and sub-categories stay in step with the URL", async ({ page }) => {
  await page.getByRole("button", { name: "Mirrors & Frames" }).click();
  await expect(page).toHaveURL("/products?category=mirrors-frames");
  await openFilters(page);
  await expect(page.getByRole("radio", { name: "Mirrors & Frames" })).toBeChecked();
  await page.getByRole("button", { name: "LED Mirrors" }).click();
  await expect(page).toHaveURL("/products?category=led-mirrors");
  await expect(cards(page).first()).toContainText("LED Mirrors");
  await page.reload();
  await expect(cards(page).first()).toContainText("LED Mirrors");
  await openFilters(page);
  await filters(page).getByRole("button", { name: "Clear Filters" }).click();
  await expect(page).toHaveURL("/products");
  await expect(status(page)).toHaveText(/Showing 1–12 of 3\d\d products/);
});

test("price range and price sorting", async ({ page }) => {
  await openFilters(page);
  await page.getByLabel("Maximum price").fill("150");
  await page.getByLabel("Sort By").selectOption("price-desc");
  await expect(status(page)).not.toContainText(/of 3\d\d/);
  const falling = await shownPrices(page);
  expect(falling.every((price) => price <= 150)).toBe(true);
  expect(falling).toEqual([...falling].sort((a, b) => b - a));
  await page.getByLabel("Minimum price").fill("100");
  await page.getByLabel("Sort By").selectOption("price-asc");
  await expect.poll(async () => Math.min(...(await shownPrices(page)))).toBeGreaterThanOrEqual(100);
  const rising = await shownPrices(page);
  expect(rising).toEqual([...rising].sort((a, b) => a - b));
});

test("pagination, page size and list view", async ({ page }) => {
  const pages = page.getByRole("navigation", { name: "Product pages" });
  const firstName = await cards(page).first().getByRole("heading").innerText();
  await expect(pages.getByRole("button", { name: "Previous page" })).toBeDisabled();
  await pages.getByRole("button", { name: "Next page" }).click();
  await expect(status(page)).toContainText("Showing 13–24");
  await expect(pages.getByRole("button", { name: "Page 2", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(cards(page).first().getByRole("heading")).not.toHaveText(firstName);
  await page.getByLabel("Show:").selectOption("24");
  await expect(cards(page)).toHaveCount(24);
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.getByRole("button", { name: "List view" })).toHaveAttribute("aria-pressed", "true");
});

test("favorites and Add to Cart update the header", async ({ page }) => {
  const header = page.getByRole("banner");
  const card = cards(page).first();
  await card.getByRole("button", { name: /^Favorite:/ }).click();
  await expect(header.getByRole("link", { name: "Favorites, 1 item" })).toBeVisible();
  await card.getByRole("button", { name: /^Add to Cart:/ }).click();
  await expect(header.getByRole("link", { name: "Shopping cart, 1 item" })).toBeVisible();
  await page.reload();
  await expect(header.getByRole("link", { name: "Shopping cart, 1 item" })).toBeVisible();
});

test("About page: slideshow and Learn More", async ({ page }) => {
  await page.goto("/about");
  await page.getByRole("button", { name: "Play the interior slideshow" }).click();
  const dialog = page.getByRole("dialog", { name: "MQ Decor interiors slideshow" });
  await expect(dialog.getByText("1 / 4")).toBeVisible();
  await dialog.getByRole("button", { name: "Next photo" }).click();
  await expect(dialog.getByText("2 / 4")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByRole("link", { name: "Learn More" }).click();
  await expect(page).toHaveURL("/solutions");
});
