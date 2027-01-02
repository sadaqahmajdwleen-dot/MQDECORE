import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { getProduct, getProductCollection, products } from "../lib/catalog";
import { getFulfillment } from "../lib/shop/fulfillment";
import { getShippingOptions, type Parcel, type ShippingRate } from "../lib/shop/shipping-rates";
import { isZipInState, toStateCode, US_STATES } from "../lib/shop/us-states.mjs";
import { MOCK_PORT, TEST_DATABASE_URL } from "../playwright.config";

/** $249, ships. */
const MIRROR = "mq-1-half-arch-led-mirror";
/** Ships. */
const PLANT = products.find((product) => getProductCollection(product)?.slug === "plants-flowers")!.slug;
/** Wall & Ceiling Panels, price on request. */
const PANEL = "acoustic-slat-panels";
const TILE = products.find((product) => product.category === "ceiling-tiles")!.slug;

/** Runs the team's order desk. Returns what it prints, also when it refuses. */
function desk(...args: string[]) {
  const env = {
    ...process.env,
    DATABASE_URL: TEST_DATABASE_URL,
    DATABASE_AUTH_TOKEN: "",
    RESEND_API_KEY: "test",
    EMAIL_FROM: "test@example.com",
    RESEND_API_URL: `http://localhost:${MOCK_PORT}`,
  };
  try {
    return execFileSync(process.execPath, ["scripts/admin.mjs", ...args], { env, encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    return `REFUSED: ${(error as { stderr: string }).stderr}`;
  }
}

/** Replaces the test rates of one ZIP code, so tests never see each other's prices. */
function setRate(zip: string, service: string, ...price: string[]) {
  for (const line of desk("rates").split("\n")) {
    if (line.includes(`ZIP ${zip}…`) && line.includes(service)) desk("rate-remove", line.split(" ")[0]);
  }
  expect(desk("rate-add", service, "--carrier", "UPS", "--zip", zip, ...price)).toContain("saved");
}

type Sent = { type?: string; number?: string; to?: string; subject?: string; text?: string; fulfillment?: string; address?: unknown; shipping?: string };
// The order desk blocks this process for seconds, so a kept connection would be closed by the time it is used again.
const allSent = async () => (await (await fetch(`http://localhost:${MOCK_PORT}/sent`, { headers: { connection: "close" } })).json()) as Sent[];
async function findSent(match: (item: Sent) => boolean) {
  let found: Sent | undefined;
  await expect.poll(async () => Boolean((found = (await allSent()).findLast(match)))).toBe(true);
  return found!;
}

/** Creates an account with these items in the cart, and opens checkout. */
async function startCheckout(page: Page, items: [slug: string, quantity: number][]) {
  const email = `guest-${randomUUID()}@example.com`;
  await page.goto("/shipping");
  const created = await page.evaluate(
    async ([to, cart]) =>
      (
        await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName: "Lina", lastName: "Haddad", email: to, phone: "+1 212 555 0100",
            password: "Walnut-Panel-27", confirmPassword: "Walnut-Panel-27", terms: true, cart, favorites: [],
          }),
        })
      ).status,
    [email, items.map(([slug, quantity]) => ({ slug, finish: "", quantity }))] as const,
  );
  expect(created).toBeLessThan(300);
  await page.goto("/checkout");
  await expect(page.getByRole("button", { name: "Place Order" })).toBeVisible();
  return email;
}

async function fillAddress(page: Page, state: string, zip: string) {
  await page.getByRole("textbox", { name: "Street address" }).fill("12 Rainbow Street");
  await page.getByRole("textbox", { name: "City" }).fill("Springfield");
  await page.getByRole("combobox", { name: "State" }).selectOption(state);
  await page.getByRole("textbox", { name: "ZIP code" }).fill(zip);
}

async function placeOrder(page: Page) {
  await page.getByRole("button", { name: "Place Order" }).click();
  await expect(page).toHaveURL(/\/account\/orders\/MQ-.*placed=1/);
  return new URL(page.url()).pathname.split("/").pop()!;
}

const review = (page: Page) => page.getByRole("region", { name: "Your order" });
const shippingRow = (page: Page) => review(page).locator("dl > div").filter({ has: page.getByText("Shipping", { exact: true }) });

test.beforeEach(({ context }) => {
  const part = () => Math.floor(Math.random() * 256);
  return context.setExtraHTTPHeaders({ "x-forwarded-for": `10.${part()}.${part()}.${part()}` });
});

test.describe("rules", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "No screen involved"));

  test("every Wall & Ceiling Panels product is pickup only, everything else ships", () => {
    expect(products.length).toBeGreaterThan(100);
    for (const product of products) {
      const collection = getProductCollection(product);
      expect(collection, product.slug).toBeDefined();
      expect(getFulfillment(product), product.slug).toBe(collection!.name === "Wall & Ceiling Panels" ? "pickup" : "shipping");
    }
    // A product added later follows its category, whatever it is called.
    const base = getProduct(MIRROR)!;
    expect(getFulfillment({ ...base, slug: "new", name: "Mirror", category: "fluted-panels" })).toBe("pickup");
    expect(getFulfillment({ ...base, slug: "new", name: "Wall Panel", category: "led-mirrors" })).toBe("shipping");
  });

  test("all 50 states and their ZIP codes are accepted", () => {
    expect(US_STATES).toHaveLength(50);
    expect(new Set(US_STATES.map((state) => state.code)).size).toBe(50);
    const capitals = `AL 36104,AK 99801,AZ 85001,AR 72201,CA 95814,CO 80202,CT 06103,DE 19901,FL 32301,GA 30303,HI 96813,ID 83702,IL 62701,IN 46225,
      IA 50309,KS 66603,KY 40601,LA 70802,ME 04330,MD 21401,MA 02201,MI 48933,MN 55102,MS 39205,MO 65101,MT 59623,NE 68502,NV 89701,NH 03301,NJ 08608,
      NM 87501,NY 12207,NC 27601,ND 58501,OH 43215,OK 73102,OR 97301,PA 17101,RI 02903,SC 29217,SD 57501,TN 37219,TX 78701,UT 84111,VT 05602,VA 23219,
      WA 98507,WV 25301,WI 53703,WY 82001`.split(",").map((entry) => entry.trim().split(" "));
    expect(capitals).toHaveLength(50);
    for (const [code, zip] of capitals) expect(isZipInState(zip, code), code).toBe(true);
    expect(isZipInState("90210", "TX")).toBe(false);
    expect(toStateCode("new york")).toBe("NY");
    expect(toStateCode("Ontario")).toBe("");
  });

  test("rates use weight, size, quantity, state and ZIP code", () => {
    const rate = (more: Partial<ShippingRate>): ShippingRate => ({
      id: "r", service: "standard", carrier: "UPS", states: "", zipPrefix: "", baseCents: 1000, perItemCents: 0, perLbCents: 0,
      maxWeightLb: null, maxLengthIn: null, dimDivisor: null, ...more,
    });
    const box: Parcel = { quantity: 2, weightLb: 10, lengthIn: 40, widthIn: 20, heightIn: 10 };
    const unknown: Parcel = { quantity: 1, weightLb: null, lengthIn: null, widthIn: null, heightIn: null };
    const cents = (rates: ShippingRate[], region = "CA", postalCode = "90210", parcels = [box]) =>
      getShippingOptions(rates, parcels, { region, postalCode }).map((option) => option.cents);

    expect(cents([])).toEqual([]);
    expect(cents([rate({})], "CA", "90210", [])).toEqual([]);
    for (const { code } of US_STATES) expect(cents([rate({})], code, "00000"), code).toEqual([1000]);
    expect(cents([rate({ perItemCents: 300, perLbCents: 50 })])).toEqual([1000 + 600 + 1000]);
    // 40 × 20 × 10 ÷ 100 = 80 lb by size, per box.
    expect(cents([rate({ perLbCents: 50, dimDivisor: 100 })])).toEqual([1000 + 80 * 2 * 50]);
    expect(cents([rate({ maxWeightLb: 19 })])).toEqual([]);
    expect(cents([rate({ maxLengthIn: 39 })])).toEqual([]);
    // No guessing when a weight is missing.
    expect(cents([rate({ perLbCents: 50 })], "CA", "90210", [box, unknown])).toEqual([]);
    const rates = [rate({}), rate({ states: "AK,HI", baseCents: 9000 }), rate({ states: "AK,HI", baseCents: 9000, service: "expedited", maxWeightLb: 5 }), rate({ zipPrefix: "902", baseCents: 700 })];
    expect(cents(rates, "TX", "78701")).toEqual([1000]);
    expect(cents(rates, "AK", "99801")).toEqual([9000]);
    expect(cents(rates, "CA", "90210")).toEqual([700]);
    // Too heavy for the Alaska rate never means the cheaper nationwide one.
    expect(cents([rate({}), rate({ states: "AK", maxWeightLb: 5 })], "AK", "99801")).toEqual([]);
  });
});

test("product pages say how each product is received", async ({ page }) => {
  await page.goto(`/products/${MIRROR}`);
  await expect(page.getByText("Ships Across the USA", { exact: true })).toBeVisible();
  await expect(page.getByText("LOCAL PICKUP ONLY", { exact: true })).toHaveCount(0);
  for (const slug of [PANEL, TILE]) {
    await page.goto(`/products/${slug}`);
    await expect(page.getByText("LOCAL PICKUP ONLY", { exact: true })).toBeVisible();
    await expect(page.getByText("Local Pickup Only – This product is available for in-store pickup and cannot be shipped.")).toBeVisible();
    await expect(page.getByText("Ships Across the USA", { exact: true })).toHaveCount(0);
  }
});

for (const [state, code, zip, base] of [
  ["California", "CA", "94105", "20"],
  ["Texas", "TX", "77002", "25"],
  ["Alaska", "AK", "99501", "80"],
  ["Hawaii", "HI", "96815", "90"],
]) {
  test(`a mirror ships to ${state} at the configured rate`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "The same on every screen");
    setRate(zip, "standard", "--base", base, "--per-item", "5");
    await startCheckout(page, [[MIRROR, 2]]);
    await expect(page.getByRole("combobox", { name: "State" }).getByRole("option")).toHaveCount(51); // 50 and the empty choice
    await expect(page.getByRole("combobox", { name: "Country" })).toHaveValue("United States");
    await fillAddress(page, state, zip);
    const shipping = Number(base) + 10;
    await expect(shippingRow(page)).toContainText(`$${shipping}.00`);
    await expect(review(page)).toContainText(`$${498 + shipping}.00`);
    const number = await placeOrder(page);
    await expect(page.getByRole("main")).toContainText(`${code}, ${zip}`);
    expect(desk("show", number)).toContain(`Shipping: $${shipping}.00 (standard)`);
    expect(await findSent((item) => item.type === "order" && item.number === number)).toMatchObject({ fulfillment: "shipping", shipping: `$${shipping}.00` });
  });
}

test("the shipping price follows the address, the service and the quantity", async ({ page }, info) => {
  const zips = { mobile: ["60601", "60602"], tablet: ["60603", "60604"], desktop: ["60605", "60606"] }[info.project.name]!;
  setRate(zips[0], "standard", "--base", "10", "--per-item", "5");
  setRate(zips[0], "expedited", "--base", "40");
  setRate(zips[1], "standard", "--base", "30", "--per-item", "5");
  await startCheckout(page, [[MIRROR, 1]]);
  await expect(shippingRow(page)).toContainText("Enter your address");
  await fillAddress(page, "Illinois", zips[0]);
  await expect(shippingRow(page)).toContainText("$15.00");
  await page.getByRole("radio", { name: /Expedited Shipping/ }).check();
  await expect(shippingRow(page)).toContainText("$40.00");
  await page.getByRole("textbox", { name: "ZIP code" }).fill(zips[1]);
  await expect(shippingRow(page)).toContainText("$35.00");
  // No rate: no invented price, and the order is still possible.
  await page.getByRole("textbox", { name: "ZIP code" }).fill("62999");
  await expect(shippingRow(page)).toContainText("Confirmed by our team");

  await page.getByRole("link", { name: "Edit cart" }).click();
  const saved = page.waitForResponse((response) => response.request().method() === "POST" && response.url().endsWith("/api/shop"));
  await page.getByRole("button", { name: /^Increase: / }).click();
  await saved;
  await page.getByRole("link", { name: "Proceed to Checkout" }).click();
  await fillAddress(page, "Illinois", zips[0]);
  await page.getByRole("radio", { name: /Standard Shipping/ }).check();
  await expect(shippingRow(page)).toContainText("$20.00");

  // The price changes while the customer is looking at the old one.
  setRate(zips[0], "standard", "--base", "12", "--per-item", "5");
  await page.getByRole("button", { name: "Place Order" }).click();
  await expect(page.getByText("The shipping price has been updated.")).toBeVisible();
  await expect(shippingRow(page)).toContainText("$22.00");
  await placeOrder(page);
});

test("wrong ZIP codes and missing states are explained", async ({ page }) => {
  await startCheckout(page, [[MIRROR, 1]]);
  await page.getByRole("button", { name: "Place Order" }).click();
  await expect(page.getByText("Please choose your state.")).toBeVisible();
  await expect(page.getByText("Please enter your ZIP code.", { exact: true })).toBeVisible();
  for (const [zip, message] of [
    ["1234", "Please enter a valid ZIP code"],
    ["ABCDE", "Please enter a valid ZIP code"],
    ["78701", "This ZIP code is not in the selected state."],
  ]) {
    await fillAddress(page, "California", zip);
    await page.getByRole("button", { name: "Place Order" }).click();
    await expect(page.getByText(message)).toBeVisible();
  }
  await expect(page).toHaveURL("/checkout");
});

test("panels alone are picked up: no address, no shipping charge", async ({ page }) => {
  const email = await startCheckout(page, [[PANEL, 3], [TILE, 2]]);
  await expect(page.getByRole("heading", { name: "Local pickup", exact: true })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Street address" })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Shipping method" })).toHaveCount(0);
  await expect(shippingRow(page)).toHaveCount(0);
  await expect(review(page)).toContainText("No shipping charge");
  const number = await placeOrder(page);
  await expect(page.getByRole("heading", { name: "Shipping address" })).toHaveCount(0);

  const webhook = await findSent((item) => item.type === "order" && item.number === number);
  expect(webhook).toMatchObject({ fulfillment: "pickup", address: null, shipping: "$0.00" });
  const mail = await findSent((item) => item.to === email && item.subject === `We received your order ${number}`);
  expect(mail.text).toContain("Local pickup items");
  expect(mail.text).not.toContain("Shipping items");

  // The order desk can't ship it either.
  expect(desk("status", number, "shipped")).toContain("REFUSED");
  expect(desk("status", number, "processing", "--tracking", "1Z999")).toContain("REFUSED");
  expect(desk("track", number, "--tracking", "1Z999")).toContain("REFUSED");
  expect(desk("quote", number, "--shipping", "25")).toContain("REFUSED");
});

test("one checkout for shipped and pickup items", async ({ page }, info) => {
  const zip = { mobile: "10001", tablet: "10002", desktop: "10003" }[info.project.name]!;
  setRate(zip, "standard", "--base", "10", "--per-item", "5");
  const email = await startCheckout(page, [[MIRROR, 1], [PLANT, 2], [PANEL, 1]]);

  await page.goto("/cart");
  const cart = (name: string) => page.getByRole("region", { name });
  await expect(cart("Shipping Items").getByRole("listitem")).toHaveCount(2);
  await expect(cart("Local Pickup Items").getByRole("listitem")).toHaveCount(1);
  await expect(cart("Local Pickup Items")).toContainText("Acoustic Slat Panels");
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const issues = async () =>
    (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()).violations.map(
      (v) => `${v.id}: ${v.nodes[0].target}`,
    );
  expect(await overflow()).toBeLessThanOrEqual(0);
  expect(await issues()).toEqual([]);

  await page.goto("/checkout");
  await fillAddress(page, "New York", zip);
  // Three shipped pieces. The panel adds nothing.
  await expect(shippingRow(page)).toContainText("$25.00");
  await expect(page.getByRole("heading", { name: "Local pickup", exact: true })).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);
  expect(await issues()).toEqual([]);
  const number = await placeOrder(page);
  await expect(page.getByText("MIXED FULFILLMENT")).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);
  expect(await issues()).toEqual([]);

  const mail = await findSent((item) => item.to === email && item.subject === `We received your order ${number}`);
  const [shippedPart, pickupPart] = mail.text!.split("Local pickup items");
  expect(shippedPart).toContain("MQ-1");
  expect(shippedPart).not.toContain("Acoustic Slat Panels");
  expect(pickupPart).toContain("Acoustic Slat Panels");
});

test("shipping, pickup and payment of a mixed order progress separately", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The same on every screen");
  setRate("10004", "standard", "--base", "10", "--per-item", "5");
  await startCheckout(page, [[MIRROR, 1], [PLANT, 2], [PANEL, 1]]);
  await fillAddress(page, "New York", "10004");
  await expect(shippingRow(page)).toContainText("$25.00");
  const number = await placeOrder(page);
  expect(desk("mixed")).toContain(number);
  expect(desk("pickup")).not.toContain(number);

  // Payment: refused until the total is final, a failure completes nothing, a success moves the order on.
  const subject = `We received your payment for order ${number}`;
  expect(desk("payment", number, "paid")).toContain("REFUSED");
  const prices = [1, 2, 3].flatMap((position) => ["--item", `${position}=100`]);
  expect(desk("quote", number, ...prices, "--tax", "8.50", "--discount", "10")).toContain("the final total is $423.50");
  expect(desk("payment", number, "failed")).toContain("Payment failed");
  expect(desk("status", number, "shipped")).toContain("REFUSED");
  expect(desk("show", number)).toContain("Shipping: Pending, Local pickup: Pending");
  expect((await allSent()).some((item) => item.subject === subject)).toBe(false);
  expect(desk("payment", number, "paid")).toContain("Shipping: Processing, Local pickup: Processing");
  expect((await findSent((item) => item.subject === subject)).text).toContain("$423.50");

  // Each part moves alone.
  expect(desk("status", number, "processing")).toContain("REFUSED");
  expect(desk("status", number, "shipped", "--carrier", "UPS", "--tracking", "1ZTEST")).toContain("Shipping: Shipped, Local pickup: Processing");
  const shipped = await findSent((item) => item.subject === `Your order ${number} has shipped`);
  expect(shipped.text).toContain("1ZTEST");
  expect(shipped.text).not.toContain("Acoustic Slat Panels");
  // No pickup place is on record, so the message needs one.
  expect(desk("status", number, "ready_for_pickup")).toContain("REFUSED");
  expect(desk("status", number, "ready_for_pickup", "--note", "Ask for Sam at the front desk")).toContain("Shipping: Shipped, Local pickup: Ready for Pickup");
  const ready = await findSent((item) => item.subject === `Your order ${number} is ready for pickup`);
  expect(ready.text).toContain("Ask for Sam at the front desk");
  expect(ready.text).not.toContain("MQ-1)");

  await page.goto("/account/tracking");
  const current = (part: string) => page.getByRole("region", { name: `${part} progress` }).locator("[aria-current=step]");
  await expect(current("Shipping")).toContainText("Shipped");
  await expect(current("Local pickup")).toContainText("Ready for Pickup");
  await expect(page.getByRole("link", { name: /Track with UPS/ })).toHaveAttribute("href", /tracknum=1ZTEST/);

  desk("status", number, "picked_up");
  expect(desk("open")).toContain(number);
  desk("status", number, "delivered");
  expect(desk("open")).not.toContain(number);
  await page.goto(`/account/orders/${number}`);
  await expect(page.getByText("Payment: Paid")).toBeVisible();
  await expect(page.getByText("$423.50")).toBeVisible();
});

test("changed requests can't ship panels or lower the price", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "No screen involved");
  const origin = info.project.use.baseURL!;
  expect((await request.post("/api/shipping", { data: { region: "CA", postalCode: "90210" } })).status()).toBe(403);
  expect((await request.post("/api/shipping", { data: { region: "CA", postalCode: "90210" }, headers: { origin } })).status()).toBe(401);

  setRate("33101", "standard", "--base", "10", "--per-item", "5");
  const quote = (body: object) =>
    page.evaluate(async (data) => {
      const response = await fetch("/api/shipping", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      return { status: response.status, ...(await response.json()) } as { status: number; options?: { id: string; cents: number }[] };
    }, body);
  const inject = (name: string, value: string) =>
    page.evaluate(
      ([key, text]) => {
        const form = document.querySelector<HTMLFormElement>("main form")!;
        form.querySelectorAll(`[name="${key}"]`).forEach((field) => field.removeAttribute("name"));
        form.append(Object.assign(document.createElement("input"), { type: "hidden", name: key, value: text }));
      },
      [name, value],
    );

  // Shipped order with an invented price, and with another cart than the saved one.
  await startCheckout(page, [[MIRROR, 1]]);
  const { options } = await quote({ region: "FL", postalCode: "33101" });
  expect(options).toMatchObject([{ cents: 1500 }]);
  expect((await quote({ region: "FL", postalCode: "99999" })).status).toBe(400);
  await fillAddress(page, "Florida", "33101");
  await expect(shippingRow(page)).toContainText("$15.00");
  await inject("shippingCents", "1");
  await page.getByRole("button", { name: "Place Order" }).click();
  await expect(page.getByText("The shipping price has been updated.")).toBeVisible();
  await page.goto("/account/orders");
  await expect(page.getByText("No orders yet")).toBeVisible();

  // Pickup-only cart that asks for shipping anyway.
  await page.context().clearCookies();
  await startCheckout(page, [[PANEL, 1]]);
  expect(await quote({ region: "FL", postalCode: "33101" })).toMatchObject({ status: 200, options: [] });
  await inject("shippingOption", options![0].id);
  await inject("fulfillment", "shipping");
  await page.getByRole("button", { name: "Place Order" }).click();
  await expect(page.getByText("These products are available for local pickup only and cannot be shipped.")).toBeVisible();
  await page.goto("/account/orders");
  await expect(page.getByText("No orders yet")).toBeVisible();
});

test("a double click places one order", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The same on every screen");
  await startCheckout(page, [[PANEL, 1]]);
  await page.getByRole("button", { name: "Place Order" }).dblclick();
  await expect(page).toHaveURL(/\/account\/orders\/MQ-/);
  await page.goto("/account/orders");
  await expect(page.getByRole("link", { name: /^MQ-/ })).toHaveCount(1);
});
