import type { Page } from "@playwright/test";

/** One entry per top-level page (same list as app/sitemap.ts), plus one of each detail page. */
export const PAGES = [
  { name: "home", path: "/" },
  { name: "catalog", path: "/catalog" },
  { name: "products", path: "/products" },
  { name: "all-products", path: "/products/all" },
  { name: "product-detail", path: "/products/marble-panels" },
  { name: "sheet-detail", path: "/products/sm-17-gold-ribbon" },
  { name: "article", path: "/resources/wall-panel-installation-guide" },
  { name: "solutions", path: "/solutions" },
  { name: "solution-detail", path: "/solutions/residential" },
  { name: "projects", path: "/projects" },
  { name: "about", path: "/about" },
  { name: "resources", path: "/resources" },
  { name: "blog", path: "/blog" },
  { name: "blog-post", path: "/blog/how-to-choose-the-perfect-wall-panels" },
  { name: "contact", path: "/contact" },
];

/** Scrolls through the page so lazy images load, then returns to the top. */
export async function openSettled(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
    await document.fonts.ready;
  });
  await page.waitForLoadState("networkidle");
}
