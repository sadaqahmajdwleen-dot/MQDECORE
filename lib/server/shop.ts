import "server-only";
import type { InStatement } from "@libsql/client";
import { getProduct } from "@/lib/catalog";
import { resolveFinish } from "@/lib/shop/pricing";
import {
  clampQuantity,
  MAX_CART_LINES,
  MAX_FAVORITES,
  MAX_QUANTITY,
  parseCart,
  parseFavorites,
  type CartLine,
  type ShopOperation,
} from "@/lib/shop/types";
import { all, transaction } from "./db";

/** Products that have left the catalog are skipped, so the header count always matches the cart page. */
export async function getCart(userId: string) {
  const lines = await all<CartLine>(
    "SELECT slug, finish, quantity FROM cart_items WHERE user_id = ? ORDER BY added_at DESC, rowid DESC",
    [userId],
  );
  return lines.filter((line) => getProduct(line.slug));
}

export async function getFavorites(userId: string) {
  const rows = await all<{ slug: string }>(
    "SELECT slug FROM favorites WHERE user_id = ? ORDER BY added_at DESC, rowid DESC",
    [userId],
  );
  return rows.map((row) => row.slug).filter((slug) => getProduct(slug));
}

const addLine = (userId: string, line: CartLine, at: number): InStatement => ({
  sql: `INSERT INTO cart_items (user_id, slug, finish, quantity, added_at)
        SELECT ?1, ?2, ?3, ?4, ?5
        WHERE (SELECT COUNT(*) FROM cart_items WHERE user_id = ?1) < ${MAX_CART_LINES}
           OR EXISTS (SELECT 1 FROM cart_items WHERE user_id = ?1 AND slug = ?2 AND finish = ?3)
        ON CONFLICT (user_id, slug, finish) DO UPDATE SET quantity = MIN(quantity + excluded.quantity, ${MAX_QUANTITY})`,
  args: [userId, line.slug, line.finish, line.quantity, at],
});

const addFavorite = (userId: string, slug: string, at: number): InStatement => ({
  sql: `INSERT INTO favorites (user_id, slug, added_at)
        SELECT ?1, ?2, ?3 WHERE (SELECT COUNT(*) FROM favorites WHERE user_id = ?1) < ${MAX_FAVORITES}
        ON CONFLICT DO NOTHING`,
  args: [userId, slug, at],
});

/** Statements that add a guest's cart and favorites to an account. Unknown products are skipped. */
export function mergeStatements(userId: string, guestCart: unknown, guestFavorites: unknown): InStatement[] {
  const now = Date.now();
  const cart = parseCart(guestCart).flatMap((line) => {
    const product = getProduct(line.slug);
    return product ? [{ ...line, finish: resolveFinish(product, line.finish) }] : [];
  });
  const favorites = parseFavorites(guestFavorites).filter((slug) => getProduct(slug));
  // Newest first in the browser, so later entries get an earlier time.
  return [
    ...cart.map((line, index) => addLine(userId, line, now - index)),
    ...favorites.map((slug, index) => addFavorite(userId, slug, now - index)),
  ];
}

/** Turns an untrusted request body into database statements. `null` means the request is invalid. */
export function operationStatements(userId: string, body: Record<string, unknown>): InStatement[] | null {
  const op = body.op as ShopOperation["op"];
  if (op === "merge") return mergeStatements(userId, body.cart, body.favorites);

  const slug = typeof body.slug === "string" ? body.slug : "";
  const finish = typeof body.finish === "string" ? body.finish : "";
  const quantity = typeof body.quantity === "number" && body.quantity >= 1 ? clampQuantity(body.quantity) : null;
  const product = getProduct(slug);
  const key = [userId, slug, finish];
  const now = Date.now();

  // Removing always works, even for products that have left the catalog.
  if (op === "remove") return [{ sql: "DELETE FROM cart_items WHERE user_id = ? AND slug = ? AND finish = ?", args: key }];
  if (op === "unfavorite") return [{ sql: "DELETE FROM favorites WHERE user_id = ? AND slug = ?", args: [userId, slug] }];
  if (!product) return null;

  switch (op) {
    case "add":
      return quantity ? [addLine(userId, { slug, finish: resolveFinish(product, finish), quantity }, now)] : null;
    case "set":
      return quantity
        ? [{ sql: "UPDATE cart_items SET quantity = ? WHERE user_id = ? AND slug = ? AND finish = ?", args: [quantity, ...key] }]
        : null;
    case "finish": {
      const to = typeof body.to === "string" ? body.to : "";
      if (to === finish || resolveFinish(product, to) !== to) return null;
      return [
        {
          sql: `INSERT INTO cart_items (user_id, slug, finish, quantity, added_at)
                SELECT user_id, slug, ?, quantity, added_at FROM cart_items WHERE user_id = ? AND slug = ? AND finish = ?
                ON CONFLICT (user_id, slug, finish) DO UPDATE SET quantity = MIN(quantity + excluded.quantity, ${MAX_QUANTITY})`,
          args: [to, ...key],
        },
        { sql: "DELETE FROM cart_items WHERE user_id = ? AND slug = ? AND finish = ?", args: key },
      ];
    }
    case "favorite":
      return [addFavorite(userId, slug, now)];
    default:
      return null;
  }
}

export async function applyStatements(statements: InStatement[]) {
  if (statements.length > 0) await transaction(statements);
}
