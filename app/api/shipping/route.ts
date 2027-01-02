/**
 * Shipping prices for the logged-in customer's saved cart.
 *
 *   POST /api/shipping { region, postalCode } → { options: ShippingOption[] }
 *
 * An empty list means no confirmed price exists for this order yet. Pickup-only
 * products are never priced. Checkout calculates everything again on submit.
 */
import { isSameOrigin, json, readJson } from "@/lib/server/same-origin";
import { getUser } from "@/lib/server/session";
import { quoteShipping } from "@/lib/server/shipping";
import { getCart } from "@/lib/server/shop";
import { describeCart } from "@/lib/shop/pricing";
import { isZip, isZipInState, toStateCode } from "@/lib/shop/us-states.mjs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, 403);
  const body = await readJson(request);
  const region = typeof body?.region === "string" ? toStateCode(body.region) : "";
  const postalCode = typeof body?.postalCode === "string" ? body.postalCode.trim() : "";
  if (!region || !isZip(postalCode) || !isZipInState(postalCode, region)) return json({ error: "invalid" }, 400);
  try {
    const user = await getUser();
    if (!user) return json({ error: "expired" }, 401);
    return json({ options: await quoteShipping(describeCart(await getCart(user.id)).lines, { region, postalCode }) });
  } catch (error) {
    console.error(`[shipping] ${error instanceof Error ? error.message : String(error)}`);
    return json({ error: "unavailable" }, 503);
  }
}
