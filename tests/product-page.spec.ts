import { expect, test, type Page } from "@playwright/test";

const GOLD_WHITE = "/products/pvc-marble-gold-vein";

/** The first /api/shop answer means React is running; clicks before that are lost. */
async function open(page: Page, path: string) {
  const ready = page.waitForResponse((response) => response.url().endsWith("/api/shop"));
  await page.goto(path);
  await ready;
}

test("thumbnails change the main photo", async ({ page }) => {
  await open(page, GOLD_WHITE);
  const thumbs = page.getByRole("list", { name: "Product images" }).getByRole("button");
  await expect(thumbs).toHaveCount(5);
  await expect(page.getByRole("img", { name: "White marble-look panel with warm gold veins" })).toBeVisible();
  await thumbs.nth(1).click();
  await expect(thumbs.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("img", { name: "White and gold marble-look feature wall behind a cream sofa" })).toBeVisible();
  await expect(page.getByRole("img", { name: "White marble-look panel with warm gold veins" })).toHaveCount(0);
});

test("quantity, cart and wishlist work together", async ({ page }) => {
  await open(page, GOLD_WHITE);
  const header = page.getByRole("banner");
  await expect(page.getByRole("button", { name: "Decrease: Quantity" })).toBeDisabled();
  await page.getByRole("button", { name: "Increase: Quantity" }).click();
  await page.getByRole("button", { name: "Increase: Quantity" }).click();
  await page.getByRole("button", { name: "Decrease: Quantity" }).click();
  await expect(page.getByRole("spinbutton", { name: "Quantity" })).toHaveValue("2");
  await expect(page.getByText("$179.98")).toBeVisible();
  await page.getByRole("button", { name: /^Add to Cart: PVC Marble Panel/ }).click();
  await expect(page.getByText("PVC Marble Panel – Gold White was added to your cart.")).toBeVisible();
  await expect(header.getByRole("link", { name: "Shopping cart, 2 items" })).toBeVisible();

  // The heart on the photo and the link under the button are the same wishlist.
  await page.getByRole("button", { name: "Add to Wishlist" }).click();
  await expect(page.getByRole("button", { name: "Favorite: PVC Marble Panel – Gold White" })).toHaveAttribute("aria-pressed", "true");
  await expect(header.getByRole("link", { name: "Favorites, 1 item" })).toBeVisible();
  await page.getByRole("button", { name: "In Your Wishlist" }).click();
  await expect(page.getByRole("button", { name: "Add to Wishlist" })).toBeVisible();
});

test("tabs switch, and the rating opens the reviews", async ({ page }) => {
  await open(page, GOLD_WHITE);
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await page.getByRole("tab", { name: "Specifications" }).click();
  await expect(page.getByRole("tabpanel").getByText("White with gold veining")).toBeVisible();
  await page.getByRole("button", { name: "No reviews yet" }).click();
  await expect(page.getByRole("tab", { name: "Reviews (0)" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { name: "Customer Reviews" })).toBeInViewport();
});

test("related products open, and can be added from the sidebar", async ({ page }) => {
  await open(page, GOLD_WHITE);
  const related = page.getByRole("complementary", { name: "You Might Also Like" });
  await expect(related.getByRole("article")).toHaveCount(2);
  await related.getByRole("button", { name: /^Favorite: Gold Eclipse/ }).click();
  await related.getByRole("button", { name: /^Add to Cart: Gold Eclipse/ }).click();
  await expect(page.getByRole("banner").getByRole("link", { name: "Shopping cart, 1 item" })).toBeVisible();
  await related.getByRole("link", { name: "Gold Eclipse" }).click();
  await expect(page).toHaveURL("/products/sm-19-gold-eclipse");
  await expect(page.getByRole("heading", { level: 1, name: "Gold Eclipse" })).toBeVisible();
  // Saved from the previous page.
  await expect(page.getByRole("button", { name: "In Your Wishlist" })).toBeVisible();
});
