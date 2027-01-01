import { expect, test } from "@playwright/test";
import { PAGES } from "./pages";

const NAV = [
  ["Home", "/"],
  ["About Us", "/about"],
  ["Catalog", "/catalog"],
  ["Products", "/products"],
  ["Solutions", "/solutions"],
  ["Projects", "/projects"],
  ["Resources", "/resources"],
  ["Contact Us", "/contact"],
] as const;

test.describe("desktop", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop"));

  test("header links open their page and mark it as current", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    for (const [label, path] of NAV) {
      const link = nav.getByRole("link", { name: label, exact: true });
      await link.click();
      await expect(page).toHaveURL(path);
      await expect(link).toHaveAttribute("aria-current", "page");
    }
  });

  test("every internal link resolves, including #anchors", async ({ page, request }) => {
    const links = new Set<string>();
    for (const { path } of PAGES) {
      await page.goto(path);
      const hrefs = await page.locator("a[href]").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
      hrefs.filter((href) => href.startsWith(new URL(page.url()).origin)).forEach((href) => links.add(href));
    }
    const broken: string[] = [];
    for (const href of links) {
      const url = new URL(href);
      const response = await request.get(url.href);
      if (!response.ok()) broken.push(`${response.status()} ${href}`);
      else if (url.hash && !(await response.text()).includes(`id="${url.hash.slice(1)}"`)) broken.push(`missing ${href}`);
    }
    expect(links.size).toBeGreaterThan(30);
    expect(broken).toEqual([]);
  });

  test("category links filter both product pages", async ({ page }) => {
    for (const path of ["/products", "/products/all"]) {
      await page.goto(`${path}?category=lighting`);
      await expect(page).toHaveURL(`${path}?category=lighting`);
      await expect(page.getByRole("radio", { name: "Lighting & Lamps" })).toBeChecked();
      await expect(page.getByRole("button", { name: "Lighting & Lamps" })).toHaveAttribute("aria-pressed", "true");
    }
  });
});

test("mobile menu opens, closes with Escape and navigates", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const nav = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(nav).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
  await page.getByRole("button", { name: "Open menu" }).click();
  await nav.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page).toHaveURL("/projects");
  await expect(nav).toBeHidden();
  await expect(page.locator("main:visible")).not.toHaveAttribute("inert");
});

test("resource filters and download notice", async ({ page }) => {
  await page.goto("/resources");
  const cards = page.locator("main li").filter({ has: page.getByRole("heading", { level: 3 }) });
  await expect(cards).toHaveCount(9);
  await page.getByRole("button", { name: "Catalogs" }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole("button", { name: "Download MQ Decor Product Catalog" }).click();
  await expect(page.getByRole("link", { name: "Browse all products online" })).toBeFocused();
  await page.getByRole("button", { name: "Guides" }).click();
  await expect(cards).toHaveCount(6);
});

test("contact form explains what to fix", async ({ page }) => {
  await page.goto("/contact?resource=brochure");
  await expect(page.getByLabel("Your Message")).toHaveValue(/MQ Decor Brochure/);
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.getByText("Please enter your full name.")).toBeVisible();
  await expect(page.getByLabel("Your Name")).toBeFocused();
  await page.getByLabel("Your Name").fill("Test Visitor");
  await page.getByLabel("Your Email").fill("not-an-email");
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
});

test("newsletter form rejects an invalid email", async ({ page }) => {
  await page.goto("/resources");
  for (const [area, label] of [
    [page.getByRole("main"), "Email address"],
    [page.getByRole("contentinfo"), "Newsletter email"],
  ] as const) {
    await area.getByLabel(label).fill("nope");
    await area.getByRole("button", { name: "Subscribe" }).click();
    await expect(area.getByText("Please enter a valid email address.")).toBeVisible();
  }
});
