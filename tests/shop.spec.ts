import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { safeNext } from "../lib/auth-routes";
import { MOCK_PORT, TEST_DATABASE_URL } from "../playwright.config";

/** $249, no finishes. */
const MIRROR = { slug: "mq-1-half-arch-led-mirror", code: "MQ-1", price: 249 };
/** Price on request, with finishes. */
const PANEL = { slug: "acoustic-slat-panels", name: "Acoustic Slat Panels", finish: "Natural Oak" };
const PASSWORD = "Walnut-Panel-27";

const heart = (page: Page) => page.getByRole("button", { name: /^Favorite: / }).first();
const cartLink = (page: Page) => page.getByRole("banner").getByRole("link", { name: /^Shopping cart/ });
const favoritesLink = (page: Page) => page.getByRole("banner").getByRole("link", { name: /^Favorites/ });
const addButton = (page: Page) => page.getByRole("button", { name: /^Add to Cart: / }).first();
const newEmail = () => `guest-${randomUUID()}@example.com`;

/** The store has loaded once the page's first /api/shop answer is in. */
async function open(page: Page, path: string) {
  const loaded = page.waitForResponse((response) => response.url().endsWith("/api/shop"));
  await page.goto(path);
  await loaded;
}

async function register(page: Page, email: string) {
  await page.getByRole("textbox", { name: "First name" }).fill("Lina");
  await page.getByRole("textbox", { name: "Last name" }).fill("Haddad");
  await page.getByRole("textbox", { name: "Email address" }).fill(email);
  await page.getByRole("textbox", { name: "Phone number" }).fill("+962 79 000 0000");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(PASSWORD);
  await page.getByRole("textbox", { name: "Confirm password" }).fill(PASSWORD);
  await page.getByRole("checkbox", { name: /I accept/ }).check();
  await page.getByRole("button", { name: "Create Account" }).click();
}

async function login(page: Page, identifier: string, password = PASSWORD) {
  await page.getByRole("textbox", { name: "Email or username" }).fill(identifier);
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(password);
  await page.getByRole("button", { name: "Log In" }).click();
}

async function logout(page: Page) {
  // The name appears once the page is interactive after a full page load; an earlier click would be lost.
  await page.getByRole("button", { name: /^Account menu, logged in as/ }).click();
  await page.getByRole("banner").getByRole("button", { name: "Logout" }).click();
  await expect(page.getByRole("status").filter({ hasText: "You are logged out" })).toBeVisible();
}

async function fillAddress(page: Page) {
  await page.getByRole("textbox", { name: "Street address" }).fill("12 Rainbow Street");
  await page.getByRole("textbox", { name: "City" }).fill("Albany");
  await page.getByRole("combobox", { name: "State" }).selectOption("New York");
  await page.getByRole("textbox", { name: "ZIP code" }).fill("12207");
}

type Sent = { type?: string; number?: string; to?: string; subject?: string; text?: string };
async function findSent(match: (item: Sent) => boolean) {
  let found: Sent | undefined;
  await expect
    .poll(async () => {
      const all = (await (await fetch(`http://localhost:${MOCK_PORT}/sent`)).json()) as Sent[];
      return Boolean((found = all.findLast(match)));
    })
    .toBe(true);
  return found!;
}

/** Sign-ups are limited per address, so every test comes from its own. */
test.beforeEach(({ context }) => {
  const part = () => Math.floor(Math.random() * 256);
  return context.setExtraHTTPHeaders({ "x-forwarded-for": `10.${part()}.${part()}.${part()}` });
});

test("guest shops, signs up at checkout, orders, and keeps everything", async ({ page }) => {
  // Fills cart and favorites without an account.
  await open(page, `/products/${MIRROR.slug}`);
  await heart(page).click();
  await expect(heart(page)).toHaveAttribute("aria-pressed", "true");
  await expect(favoritesLink(page)).toHaveAccessibleName("Favorites, 1 item");
  await page.getByRole("button", { name: "Increase: Quantity" }).click();
  await addButton(page).click();
  await expect(cartLink(page)).toHaveAccessibleName("Shopping cart, 2 items");

  await open(page, `/products/${PANEL.slug}`);
  await page.getByTitle(PANEL.finish).click();
  await addButton(page).click();
  await expect(cartLink(page)).toHaveAccessibleName("Shopping cart, 3 items");

  // The cart calculates and edits.
  await cartLink(page).click();
  await expect(page).toHaveURL("/cart");
  const summary = page.getByRole("region", { name: "Order Summary" });
  await expect(summary).toContainText("$498.00");
  await expect(page.getByRole("combobox", { name: "Finish" })).toHaveValue(PANEL.finish);
  await page.getByRole("button", { name: /^Increase: .*MQ-1\)/ }).click();
  await expect(summary).toContainText("$747.00");
  await expect(summary).toContainText("Price on request1 item");

  // Checkout needs a login.
  await page.getByRole("link", { name: "Proceed to Checkout" }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Fcheckout&reason=checkout/);
  await expect(page.getByText("Please log in or create an account to continue with your purchase.")).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Create Account" }).click();
  await expect(page).toHaveURL(/\/register\?next=%2Fcheckout/);
  const email = newEmail();
  await register(page, email);

  // Straight back to checkout with the same cart.
  await expect(page).toHaveURL("/checkout");
  await expect(page.getByText("Welcome to MQ Modern Decor, Lina.")).toBeVisible();
  const order = page.getByRole("region", { name: "Your order" });
  await expect(order).toContainText("$747.00");
  await expect(order).toContainText(PANEL.finish);
  await page.getByRole("button", { name: "Place Order" }).click();
  await expect(page.getByText("Please enter your street address.")).toBeVisible();
  await fillAddress(page);
  await page.getByRole("button", { name: "Place Order" }).click();

  await expect(page).toHaveURL(/\/account\/orders\/MQ-.*placed=1/);
  await expect(page.getByText("Thank you, Lina. We have your order.")).toBeVisible();
  await expect(cartLink(page)).toHaveAccessibleName("Shopping cart, 0 items");
  const number = new URL(page.url()).pathname.split("/").pop()!;
  const webhook = await findSent((item) => item.type === "order" && item.number === number);
  expect(webhook).toMatchObject({ subtotal: "$747.00", customer: { email } });
  await findSent((item) => item.to === email && item.subject === `We received your order ${number}`);

  // The team updates the order; the customer sees it.
  execFileSync(
    process.execPath,
    ["scripts/admin.mjs", "status", number, "shipped", "--carrier", "DHL", "--tracking", "JD0146", "--note", "Left our warehouse"],
    { env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL, RESEND_API_KEY: "", EMAIL_FROM: "" } },
  );
  await open(page, "/account/tracking");
  await expect(page.getByRole("listitem").filter({ hasText: /^Shipped/ })).toHaveAttribute("aria-current", "step");
  await expect(page.getByText("Left our warehouse", { exact: true })).toBeVisible();
  await expect(page.getByText("JD0146")).toBeVisible();

  // Favorites survive logout and login. Nothing private stays behind.
  await logout(page);
  await expect(favoritesLink(page)).toHaveAccessibleName("Favorites, 0 items");
  await page.goto("/account/orders");
  await expect(page).toHaveURL(/\/login\?next=%2Faccount%2Forders/);
  await login(page, email);
  await expect(page).toHaveURL("/account/orders");
  await expect(page.getByRole("link", { name: number })).toBeVisible();
  await expect(favoritesLink(page)).toHaveAccessibleName("Favorites, 1 item");

  // Another customer cannot open this order.
  await logout(page);
  await open(page, "/register");
  await register(page, newEmail());
  await expect(page).toHaveURL("/account");
  await page.goto(`/account/orders/${number}`);
  await expect(page.getByText("This page could not be found")).toBeVisible();
});

test("guest cart and favorites join an existing account, and sync across devices", async ({ page, browser }) => {
  const email = newEmail();
  await open(page, "/register");
  await register(page, email);
  await expect(page).toHaveURL("/account");
  await open(page, `/products/${MIRROR.slug}`);
  const saved = page.waitForResponse((response) => response.request().method() === "POST" && response.url().endsWith("/api/shop"));
  await addButton(page).click();
  await saved;

  const context = await browser.newContext();
  const phone = await context.newPage();
  await open(phone, "/products/all");
  await addButton(phone).click();
  await heart(phone).click();
  await expect(favoritesLink(phone)).toHaveAccessibleName("Favorites, 1 item");
  await phone.getByRole("button", { name: "Account menu" }).click();
  await phone.getByRole("banner").getByRole("link", { name: "Login" }).click();
  await login(phone, email);
  await expect(phone).toHaveURL("/account");
  await expect(cartLink(phone)).toHaveAccessibleName("Shopping cart, 2 items");

  await open(page, "/favorites");
  await expect(cartLink(page)).toHaveAccessibleName("Shopping cart, 2 items");
  await expect(page.getByRole("list", { name: "Favorite products" }).getByRole("article")).toHaveCount(1);
  await page.getByRole("button", { name: /^Remove from favorites/ }).click();
  await expect(page.getByRole("heading", { name: "No favorites yet" })).toBeVisible();
  await context.close();
});

test("an expired session keeps the change and asks to log in", async ({ page, context }) => {
  await open(page, "/register");
  await register(page, newEmail());
  await expect(page).toHaveURL("/account");
  await open(page, `/products/${MIRROR.slug}`);
  await context.addCookies([{ name: "mq_session", value: "expired", domain: "localhost", path: "/", httpOnly: true, secure: true }]);
  await addButton(page).click();
  await expect(page.getByText("Your session has expired. Your items are kept on this device.")).toBeVisible();
  await expect(cartLink(page)).toHaveAccessibleName("Shopping cart, 1 item");
  await page.goto("/checkout");
  await expect(page.getByText("Your session has expired. Please log in again to continue.")).toBeVisible();
});

test("the page to return to is always on this website", ({}, info) => {
  test.skip(info.project.name !== "desktop");
  for (const path of ["https://evil.com", "//evil.com", "/\\evil.com", "/.//evil.com", "/x/..//evil.com", "/\t/evil.com", "evil.com", "/login", "/api/shop", null]) {
    expect(safeNext(path), String(path)).toBe("/account");
  }
  expect(safeNext("/checkout")).toBe("/checkout");
  expect(safeNext("/products/all?category=lighting#top")).toBe("/products/all?category=lighting#top");
});

test("login and registration explain problems", async ({ page }) => {
  await open(page, "/login?next=https://example.com/steal");
  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page.getByText("Please enter your email or username.")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Email or username" })).toBeFocused();
  await login(page, newEmail());
  await expect(page.getByText("The email, username or password is not correct.")).toBeVisible();
  const password = page.getByRole("textbox", { name: "Password", exact: true });
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");

  const email = newEmail();
  await open(page, "/register");
  await page.getByRole("button", { name: "Create Account" }).click();
  await expect(page.getByText("Please accept the Terms & Conditions to create an account.")).toBeVisible();
  await register(page, email);
  await expect(page).toHaveURL("/account");
  await logout(page);
  await open(page, "/register");
  await register(page, email);
  await expect(page.getByText("This email already has an account. Please log in instead.")).toBeVisible();

  // A link to another website is never followed after login.
  await open(page, "/login?next=https://example.com/steal");
  await login(page, email);
  await expect(page).toHaveURL("/account");
});

test("customer manages profile, username, password and addresses", async ({ page }) => {
  const email = newEmail();
  const username = `lina.${randomUUID().slice(0, 8)}`;
  await open(page, "/register");
  await register(page, email);
  await expect(page).toHaveURL("/account");

  await open(page, "/account/profile");
  await page.getByRole("textbox", { name: "First name" }).fill("Layla");
  await page.getByRole("button", { name: "Save Information" }).click();
  await expect(page.getByText("Your information has been saved.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Account menu, logged in as Layla" })).toBeVisible();

  await open(page, "/account/settings");
  await page.getByRole("textbox", { name: "Username" }).fill(username);
  await page.getByRole("textbox", { name: "Current password" }).fill("wrong-password-1");
  await page.getByRole("button", { name: "Save Login Details" }).click();
  await expect(page.getByText("This is not your current password.")).toBeVisible();
  await page.getByRole("textbox", { name: "Current password" }).fill(PASSWORD);
  await page.getByRole("button", { name: "Save Login Details" }).click();
  await expect(page.getByText("Your login details have been saved.")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Username" })).toHaveValue(username);

  await open(page, "/account/addresses");
  await page.getByRole("button", { name: "Add Address" }).click();
  await fillAddress(page);
  await page.getByRole("button", { name: "Save Address" }).click();
  await expect(page.getByText("Default address", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^Edit address/ }).click();
  await page.getByRole("textbox", { name: "City" }).fill("Troy");
  await page.getByRole("button", { name: "Save Address" }).click();
  await expect(page.getByText("Troy, NY, 12207, United States")).toBeVisible();
  await page.getByRole("button", { name: /^Delete address/ }).click();
  await expect(page.getByText("You have not saved an address yet.")).toBeVisible();

  const changed = "Marble-Mirror-28";
  await open(page, "/account/password");
  await page.getByRole("textbox", { name: "Current password" }).fill(PASSWORD);
  await page.getByRole("textbox", { name: "New password", exact: true }).fill(changed);
  await page.getByRole("textbox", { name: "Confirm new password" }).fill(changed);
  await page.getByRole("button", { name: "Change Password" }).click();
  await expect(page.getByText("Your password has been changed.")).toBeVisible();

  await logout(page);
  await open(page, "/login");
  await login(page, username, PASSWORD);
  await expect(page.getByText("The email, username or password is not correct.")).toBeVisible();
  await login(page, username, changed);
  await expect(page).toHaveURL("/account");
});

test("email links confirm the address and reset a forgotten password once", async ({ page }) => {
  const email = newEmail();
  await open(page, "/register");
  await register(page, email);
  await expect(page).toHaveURL("/account");
  const linkIn = (message: Sent) => {
    const url = new URL(message.text!.match(/https?:\S+/)![0]);
    return url.pathname + url.search;
  };

  await page.goto(linkIn(await findSent((item) => item.to === email && item.subject === "Confirm your email address")));
  await page.getByRole("button", { name: "Confirm Email" }).click();
  await expect(page.getByText("Your email address is confirmed.", { exact: true })).toBeVisible();

  await page.goto("/forgot-password");
  await page.getByRole("textbox", { name: "Email address" }).fill(email);
  await page.getByRole("button", { name: "Send Reset Link" }).click();
  await expect(page.getByText(`If ${email} has an account`)).toBeVisible();
  const reset = linkIn(await findSent((item) => item.to === email && item.subject === "Reset your password"));

  const submit = async (password: string, link = reset) => {
    await page.goto(link);
    await page.getByRole("textbox", { name: "New password", exact: true }).fill(password);
    await page.getByRole("textbox", { name: "Confirm new password" }).fill(password);
    await page.getByRole("button", { name: "Save New Password" }).click();
  };
  await submit("Fluted-Oak-29");
  // The old session ended with the old password.
  await expect(page.getByText("Your password has been changed. Please log in with the new one.")).toBeVisible();
  await login(page, email, "Fluted-Oak-29");
  await expect(page).toHaveURL("/account");
  await submit("Second-Use-30");
  await expect(page.getByText("This link has expired or was already used.")).toBeVisible();

  // Changing the password in the account cancels a reset link that is still open.
  await page.goto("/forgot-password");
  await page.getByRole("textbox", { name: "Email address" }).fill(email);
  await page.getByRole("button", { name: "Send Reset Link" }).click();
  const second = linkIn(
    await findSent((item) => item.to === email && item.subject === "Reset your password" && !item.text!.includes(reset)),
  );
  await open(page, "/account/password");
  await page.getByRole("textbox", { name: "Current password" }).fill("Fluted-Oak-29");
  await page.getByRole("textbox", { name: "New password", exact: true }).fill("Linen-Wall-31");
  await page.getByRole("textbox", { name: "Confirm new password" }).fill("Linen-Wall-31");
  await page.getByRole("button", { name: "Change Password" }).click();
  await expect(page.getByText("Your password has been changed.")).toBeVisible();
  await submit("Third-Use-32", second);
  await expect(page.getByText("This link has expired or was already used.")).toBeVisible();
});

test("the API rejects other websites, guests and bad data", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop");
  const post = (data: object, headers = {}) => request.post("/api/shop", { data, headers });
  const origin = info.project.use.baseURL!;
  expect((await post({ op: "add" }, { origin: "https://example.com" })).status()).toBe(403);
  expect((await post({ op: "add" })).status()).toBe(403);
  expect((await post({ op: "add", slug: MIRROR.slug, quantity: 1 }, { origin })).status()).toBe(401);
  await open(page, "/register");
  await register(page, newEmail());
  await expect(page).toHaveURL("/account");
  const send = (body: object) =>
    page.evaluate(
      async (data) =>
        (await fetch("/api/shop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })).status,
      body,
    );
  expect(await send({ op: "add", slug: "no-such-product", quantity: 1 })).toBe(400);
  expect(await send({ op: "add", slug: MIRROR.slug, quantity: -5 })).toBe(400);
  expect(await send({ op: "add", slug: MIRROR.slug, quantity: 1 })).toBe(200);
  const cookie = (await page.context().cookies()).find((item) => item.name === "mq_session");
  expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax" });
});

test("repeated wrong passwords are blocked", async ({ request }, info) => {
  test.skip(info.project.name !== "desktop");
  const email = newEmail();
  const attempt = () =>
    request.post("/api/auth/login", {
      data: { identifier: email, password: "nope" },
      headers: { origin: info.project.use.baseURL!, "x-forwarded-for": "203.0.113.9" },
    });
  for (let i = 0; i < 10; i++) expect((await attempt()).status()).toBe(401);
  expect((await attempt()).status()).toBe(429);
});

test("mobile menu has the account links", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  await open(page, "/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const nav = page.getByRole("navigation", { name: "Mobile navigation" });
  for (const name of ["Login", "Create Account", "My Favorites", "Shopping Cart"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await nav.getByRole("link", { name: "Create Account" }).click();
  await register(page, newEmail());
  await expect(page.getByRole("button", { name: "Account menu, logged in as Lina" })).toBeVisible();
  await page.getByRole("button", { name: "Open menu" }).click();
  for (const name of ["My Account", "My Orders", "My Favorites", "Shopping Cart"]) {
    await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await nav.getByRole("button", { name: "Logout" }).click();
  await expect(page.getByText("You are logged out.")).toBeVisible();
});

test("account pages are accessible and fit the screen", async ({ page }) => {
  const check = async (path: string) => {
    await open(page, path);
    await expect(page.locator("main:visible [aria-busy=true]")).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect.soft(overflow, `${path} overflow`).toBeLessThanOrEqual(0);
    expect.soft(violations.map((v) => `${v.id}: ${v.nodes[0].target} | ${v.nodes[0].any[0]?.message ?? v.help}`), path).toEqual([]);
  };
  for (const path of ["/cart", "/favorites", "/forgot-password", "/reset-password?token=x", "/shipping", "/terms"]) await check(path);
  await open(page, "/products/all");
  await heart(page).click();
  await addButton(page).click();
  await check("/login?next=/checkout&reason=checkout");
  await check("/register");
  await register(page, newEmail());
  await expect(page).toHaveURL("/account");
  const pages = ["/cart", "/favorites", "/checkout", "/account", "/account/profile", "/account/orders", "/account/tracking"];
  for (const path of [...pages, "/account/addresses", "/account/settings", "/account/password"]) await check(path);
});
