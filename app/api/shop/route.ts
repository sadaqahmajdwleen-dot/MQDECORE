/**
 * The visitor's login state, cart and favorites.
 *
 *   GET  /api/shop → ShopState (an empty one for guests, whose cart lives in the browser)
 *   POST /api/shop → applies one ShopOperation for a logged-in customer, returns the new ShopState
 */
import { json, isSameOrigin, readJson } from "@/lib/server/same-origin";
import { getUser, type SessionUser } from "@/lib/server/session";
import { applyStatements, getCart, getFavorites, operationStatements } from "@/lib/server/shop";
import type { ShopState } from "@/lib/shop/types";

async function getState(user: SessionUser): Promise<ShopState> {
  const [cart, favorites] = await Promise.all([getCart(user.id), getFavorites(user.id)]);
  return { user: { firstName: user.firstName }, cart, favorites };
}

const unavailable = (error: unknown) => {
  console.error(`[shop] ${error instanceof Error ? error.message : String(error)}`);
  return json({ error: "unavailable" }, 503);
};

export async function GET() {
  const user = await getUser().catch((error: unknown) => unavailable(error));
  if (user instanceof Response) return user;
  if (!user) return json({ user: null, cart: [], favorites: [] } satisfies ShopState);
  return getState(user).then((state) => json(state), unavailable);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "forbidden" }, 403);
  const body = await readJson(request);
  if (!body) return json({ error: "invalid" }, 400);
  try {
    const user = await getUser();
    if (!user) return json({ error: "expired" }, 401);
    const statements = operationStatements(user.id, body);
    if (!statements) return json({ error: "invalid" }, 400);
    await applyStatements(statements);
    return json(await getState(user));
  } catch (error) {
    return unavailable(error);
  }
}
