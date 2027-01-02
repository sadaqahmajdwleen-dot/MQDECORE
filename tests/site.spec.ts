import { expect, test, type Locator, type Page } from "@playwright/test";
import { PAGES } from "./pages";

const NAV = [
  ["Home", "/"],
  ["About Us", "/about"],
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

  test("the navigation is centred in the header, with even spacing", async ({ page }) => {
    for (const width of [1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const items = await page
        .getByRole("navigation", { name: "Main navigation" })
        .locator("a[href]:visible")
        .evaluateAll((all) => all.map((a) => a.getBoundingClientRect()).map(({ left, right }) => ({ left, right })));
      const bar = (await page.getByRole("banner").boundingBox())!;
      expect(items).toHaveLength(NAV.length);
      expect.soft(Math.abs((items[0].left + items.at(-1)!.right) / 2 - (bar.x + bar.width / 2)), `${width}px`).toBeLessThanOrEqual(1);
      const gaps = items.slice(1).map((item, index) => item.left - items[index].right);
      expect.soft(Math.max(...gaps) - Math.min(...gaps), `${width}px`).toBeLessThanOrEqual(1);
      const logo = (await page.getByRole("banner").getByRole("link").first().boundingBox())!;
      const icons = (await page.getByRole("banner").getByRole("link", { name: /^Favorites/ }).boundingBox())!;
      expect.soft(logo.x + logo.width, `${width}px`).toBeLessThan(items[0].left);
      expect.soft(items.at(-1)!.right, `${width}px`).toBeLessThan(icons.x);
    }
  });

  test("every response carries the security headers", async ({ request }) => {
    for (const path of ["/", "/login", "/api/shop"]) {
      const headers = (await request.get(path)).headers();
      expect.soft(headers, path).toMatchObject({
        "content-security-policy": "frame-ancestors 'self'",
        "x-frame-options": "SAMEORIGIN",
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin",
      });
      expect.soft(headers["x-powered-by"], path).toBeUndefined();
    }
  });

  test("product pages give search engines the shown price, and none when it is on request", async ({ page }) => {
    for (const [slug, price] of [
      ["mq-2-organic-led-mirror", "249.00"],
      ["sm-17-gold-ribbon", undefined],
    ] as const) {
      await page.goto(`/products/${slug}`);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const product = blocks.map((text) => JSON.parse(text)).find((data) => data["@type"] === "Product");
      expect(product.name).toBe(await page.getByRole("heading", { level: 1 }).innerText());
      expect(product.image.length).toBeGreaterThan(0);
      expect(product.offers?.price).toBe(price);
      await expect(page.getByText(price ? /^How much does/ : /^How do I get pricing/)).toBeVisible();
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
  await expect(cards).toHaveCount(8);
  await page.getByRole("button", { name: "Brochures" }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole("button", { name: "Download MQ Decor Brochure" }).click();
  await expect(page.getByRole("link", { name: "Ask us to send it" })).toBeFocused();
  await page.getByRole("button", { name: "Guides" }).click();
  await expect(cards).toHaveCount(6);
});

test("the removed catalog page is gone and nothing links to it", async ({ page, request }) => {
  expect((await request.get("/catalog")).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toMatch(/\/catalog</);
  for (const { path } of PAGES) {
    await page.goto(path);
    await expect.soft(page.locator('a[href^="/catalog"]'), path).toHaveCount(0);
    expect.soft(await page.locator("body").innerText(), path).not.toMatch(/catalog/i);
  }
});

test("no page shows an empty image frame", async ({ page }) => {
  for (const path of ["/", "/about", "/solutions", "/projects", "/resources", "/contact"]) {
    await page.goto(path);
    const empty = await page.locator("[data-image-key]:not(:has(img))").evaluateAll((all) => all.map((el) => el.getAttribute("data-image-key")));
    expect.soft(empty, path).toEqual([]);
  }
});

test.describe("shipping ticker", () => {
  const position = (page: Page) =>
    page.locator(".ticker-track").evaluate((track) => new DOMMatrix(getComputedStyle(track).transform).m41);

  test("is still with reduced motion, and read out once", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".ticker > p")).toHaveText("NOW SHIPPING TO ALL 50 U.S. STATES!");
    expect(await position(page)).toBe(0);
  });

  test("scrolls, and joins the hero to the statistics card", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const start = await position(page);
    await expect.poll(() => position(page)).toBeLessThan(start - 10);
    const ticker = (await page.locator(".ticker").boundingBox())!;
    const button = (await page.getByRole("link", { name: "Explore Collection" }).first().boundingBox())!;
    const stats = (await page.getByLabel("MQ Decor in numbers").boundingBox())!;
    expect(ticker.y).toBeGreaterThan(button.y + button.height);
    const hero = (await page.locator("main section").first().boundingBox())!;
    const firstIcon = (await page.getByLabel("MQ Decor in numbers").locator("svg").first().locator("..").boundingBox())!;
    // Centred on the hero's bottom edge, over the card's top edge, clear of the card's icons.
    expect(Math.abs(ticker.y + ticker.height / 2 - (hero.y + hero.height))).toBeLessThanOrEqual(1);
    expect(ticker.y).toBeLessThan(stats.y);
    expect(ticker.y + ticker.height).toBeGreaterThan(stats.y);
    expect(ticker.y + ticker.height).toBeLessThan(firstIcon.y - 8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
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

test("social icons open the official accounts in a new tab", async ({ page }, info) => {
  const official = [
    ["Facebook", "https://www.facebook.com/people/MQ-Decor/61574037786976/?rdid=ELQFOM8HiRfIv2jC&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F19DFf9Cc5x%2F"],
    ["Snapchat", "https://www.snapchat.com/@mqdecor?share_id=mRjEBhNSNLg&locale=ar-JO"],
    ["Instagram", "https://www.instagram.com/mq_decorations"],
  ];
  await page.goto("/contact");
  const areas = [page.getByRole("contentinfo"), page.getByRole("main")];
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: /open menu/i }).click();
    areas.unshift(page.getByRole("navigation", { name: "Mobile navigation" }));
  }
  for (const area of areas) {
    const icons = area.getByRole("list", { name: "Social media", includeHidden: true }).locator("a");
    const found = await icons.evaluateAll((all) =>
      all.map((a) => [a.getAttribute("aria-label")!.replace(" (opens in a new tab)", ""), a.getAttribute("href"), a.getAttribute("target"), a.getAttribute("rel")]),
    );
    expect(found.filter(([label]) => label !== "WhatsApp")).toEqual(official.map((link) => [...link, "_blank", "noopener noreferrer"]));
  }
  if (info.project.name === "mobile") await page.keyboard.press("Escape");
  for (const [label, href] of official) {
    // Answer locally: the test checks where the click goes, not the other site.
    await page.context().route((url) => url.href === href, (route) => route.fulfill({ body: "ok" }));
    const popup = page.waitForEvent("popup");
    await page.getByRole("contentinfo").getByRole("link", { name: label }).click();
    await expect(await popup).toHaveURL(href);
  }
});

test("contact form keeps the message and offers WhatsApp when it can't be delivered", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Your Name").fill("Test Visitor");
  await page.getByLabel("Your Email").fill("visitor@example.com");
  await page.getByLabel("Your Message").fill("I need wall panels for a lobby.");
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.getByText("your message was not sent")).toBeVisible();
  await expect(page.getByLabel("Your Message")).toHaveValue("I need wall panels for a lobby.");
  await expect(page.getByRole("link", { name: "Send it on WhatsApp instead" })).toHaveAttribute("href", /wa\.me\/\d+\?text=I%20need%20wall%20panels/);
});

test("contact page links go somewhere", async ({ page }) => {
  await page.goto("/contact");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: /13653 Kenton Ave/ })).toHaveAttribute("href", /google\.com\/maps/);
  for (const href of await main.getByRole("link").evaluateAll((all) => all.map((el) => el.getAttribute("href")))) {
    expect(href).toMatch(/^(\/|#contact-form$|https:\/\/|tel:|mailto:)/);
  }
});

test("official phone, email and address are on every page, in the footer and for search engines", async ({ page }) => {
  const address = "13653 Kenton Ave, Crestwood, IL 60418, USA";
  const expectDetails = async (area: Locator) => {
    await expect(area.getByRole("link", { name: "+1 331-280-2344" }).first()).toHaveAttribute("href", "tel:+13312802344");
    await expect(area.getByRole("link", { name: "mqdecor57@gmail.com" })).toHaveAttribute("href", "mailto:mqdecor57@gmail.com");
    const map = area.getByRole("link", { name: address });
    await expect(map).toHaveAttribute("href", `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`);
    await expect(map).toHaveAttribute("target", "_blank");
    await expect(map).toHaveAttribute("rel", "noopener noreferrer");
  };
  for (const { path } of PAGES) {
    await page.goto(path);
    await expectDetails(page.getByRole("contentinfo"));
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const business = blocks.map((text) => JSON.parse(text)).filter((data) => data["@type"] === "LocalBusiness");
    expect(business, path).toHaveLength(1);
    expect(business[0]).toMatchObject({
      telephone: "+1 331-280-2344",
      email: "mqdecor57@gmail.com",
      address: { streetAddress: "13653 Kenton Ave", addressLocality: "Crestwood", addressRegion: "IL", postalCode: "60418", addressCountry: "US" },
    });
    expect(business[0].sameAs).toHaveLength(3);
    expect(await page.content(), path).not.toMatch(/Amman|info@mqdecor\.com|\+962/);
  }
  await page.goto("/contact");
  await expectDetails(page.getByRole("main"));
  await expect(page.getByTitle(`Map of ${address}`)).toHaveAttribute("src", /google\.com\/maps\?q=13653%20Kenton/);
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
