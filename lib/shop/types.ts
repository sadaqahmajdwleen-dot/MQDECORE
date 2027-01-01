/** Cart and favorites shapes shared by the browser and the server. Keep free of the product catalog. */
export const MAX_QUANTITY = 9999;
export const MAX_CART_LINES = 200;
export const MAX_FAVORITES = 500;

export type CartLine = {
  slug: string;
  /** Chosen finish, or "" when the product has none. */
  finish: string;
  quantity: number;
};

export type ShopUser = { firstName: string };

export type ShopState = {
  user: ShopUser | null;
  cart: CartLine[];
  favorites: string[];
};

export type ShopOperation =
  | { op: "add"; slug: string; finish: string; quantity: number }
  | { op: "set"; slug: string; finish: string; quantity: number }
  | { op: "remove"; slug: string; finish: string }
  | { op: "finish"; slug: string; finish: string; to: string }
  | { op: "favorite"; slug: string }
  | { op: "unfavorite"; slug: string }
  | { op: "merge"; cart: CartLine[]; favorites: string[] };

export const clampQuantity = (value: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.round(value)));

export const isSameLine = (a: Pick<CartLine, "slug" | "finish">, b: Pick<CartLine, "slug" | "finish">) =>
  a.slug === b.slug && a.finish === b.finish;

/** Reads untrusted data (localStorage or a request body) as cart lines. */
export function parseCart(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  const lines: CartLine[] = [];
  for (const item of value.slice(0, MAX_CART_LINES)) {
    const { slug, finish = "", quantity } = (item ?? {}) as Record<string, unknown>;
    if (typeof slug !== "string" || typeof finish !== "string") continue;
    if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity < 1) continue;
    lines.push({ slug, finish, quantity: clampQuantity(quantity) });
  }
  return lines;
}

export function parseFavorites(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((slug): slug is string => typeof slug === "string"))].slice(0, MAX_FAVORITES);
}

/** Applies one change to a cart and favorites list (used for guests and for instant feedback). */
export function applyOperation({ cart, favorites }: Pick<ShopState, "cart" | "favorites">, change: ShopOperation) {
  switch (change.op) {
    case "add": {
      const existing = cart.find((line) => isSameLine(line, change));
      cart = existing
        ? cart.map((line) => (line === existing ? { ...line, quantity: clampQuantity(line.quantity + change.quantity) } : line))
        : [{ slug: change.slug, finish: change.finish, quantity: clampQuantity(change.quantity) }, ...cart].slice(0, MAX_CART_LINES);
      break;
    }
    case "set":
      cart = cart.map((line) => (isSameLine(line, change) ? { ...line, quantity: clampQuantity(change.quantity) } : line));
      break;
    case "remove":
      cart = cart.filter((line) => !isSameLine(line, change));
      break;
    case "finish": {
      const target = { slug: change.slug, finish: change.to };
      const moving = cart.find((line) => isSameLine(line, change));
      if (!moving || change.to === change.finish) break;
      const other = cart.find((line) => isSameLine(line, target));
      cart = cart
        .filter((line) => line !== other)
        .map((line) => (line === moving ? { ...target, quantity: clampQuantity(moving.quantity + (other?.quantity ?? 0)) } : line));
      break;
    }
    case "favorite":
      if (!favorites.includes(change.slug)) favorites = [change.slug, ...favorites].slice(0, MAX_FAVORITES);
      break;
    case "unfavorite":
      favorites = favorites.filter((slug) => slug !== change.slug);
      break;
    case "merge":
      break; // only the server merges
  }
  return { cart, favorites };
}
