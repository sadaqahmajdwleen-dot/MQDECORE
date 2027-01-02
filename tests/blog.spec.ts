import { expect, test, type Page } from "@playwright/test";

const FIRST_PAGE = [
  "Top 5 Interior Design Trends for 2026",
  "How to Choose the Perfect Wall Panels",
  "Modern Decor Ideas for Small Spaces",
  "The Benefits of PVC Panels in Modern Homes",
  "How to Create a Luxury Look on a Budget",
  "Decorating Tips for a Timeless Home",
];

const titles = (page: Page) => page.getByRole("main").getByRole("heading", { level: 2 });
const pages = (page: Page) => page.getByRole("navigation", { name: "Blog pages" });

test("pagination shows each article once and keeps the page in the URL", async ({ page }) => {
  await page.goto("/blog");
  await expect(titles(page)).toHaveText(FIRST_PAGE);
  await expect(pages(page).getByLabel("Previous page")).toHaveAttribute("aria-disabled", "true");

  const seen = [...FIRST_PAGE];
  await pages(page).getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL("/blog?page=2");
  await expect(pages(page).getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  await expect(titles(page)).toHaveCount(6);
  seen.push(...(await titles(page).allInnerTexts()));

  await pages(page).getByRole("link", { name: "Page 3" }).click();
  await expect(page).toHaveURL("/blog?page=3");
  await expect(titles(page)).toHaveCount(3);
  seen.push(...(await titles(page).allInnerTexts()));
  expect(new Set(seen).size).toBe(15);
  await expect(pages(page).getByLabel("Next page")).toHaveAttribute("aria-disabled", "true");

  await page.goBack();
  await expect(pages(page).getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
  await pages(page).getByRole("link", { name: "Previous page" }).click();
  await expect(titles(page)).toHaveText(FIRST_PAGE);
});

test("a shared page link opens that page, and invalid ones stay in range", async ({ page }) => {
  for (const [query, current] of [["2", "2"], ["99", "3"], ["abc", "1"], ["-1", "1"]]) {
    await page.goto(`/blog?page=${query}`);
    await expect(pages(page).locator("[aria-current=page]")).toHaveText(current);
  }
});

test("every card opens its own article", async ({ page }) => {
  for (const n of [1, 2, 3]) {
    await page.goto(`/blog?page=${n}`);
    await expect(pages(page).locator("[aria-current=page]")).toHaveText(String(n));
    const cards = await titles(page)
      .getByRole("link")
      .evaluateAll((all) => all.map((a) => ({ title: a.textContent!, href: a.getAttribute("href")! })));
    for (const { title, href } of cards) {
      await page.goto(href);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    }
  }
  await page.goto("/blog");
  // The card's link covers its text, so click that spot rather than the text element.
  await page.getByText("Read More").first().click({ force: true });
  await expect(page).toHaveURL("/blog/top-5-interior-design-trends-for-2026");
  await page.getByRole("link", { name: "All articles" }).click();
  await expect(page).toHaveURL("/blog");
});

test("loads without console errors, and an unknown article is a 404", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  page.on("pageerror", (error) => errors.push(error.message));
  for (const path of ["/blog", "/blog?page=2", "/blog/decorating-tips-for-a-timeless-home"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
  await page.goto("/blog/does-not-exist");
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText("Our Blog");
  await expect(page.locator('meta[name="robots"][content="noindex"]').first()).toBeAttached();
});

test("the footer links to the blog only on blog pages", async ({ page }) => {
  const link = page.getByRole("contentinfo").getByRole("link", { name: "Blog", exact: true });
  await page.goto("/blog");
  await expect(link).toBeVisible();
  await page.goto("/about");
  await expect(link).toHaveCount(0);
});
