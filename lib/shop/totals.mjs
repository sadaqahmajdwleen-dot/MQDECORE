/**
 * Order totals, calculated the same way at checkout, in the account, in emails
 * and in scripts/admin.mjs. `null` means "not confirmed yet" and is never
 * treated as free: the total is then marked as not final.
 *
 * @param {{ subtotalCents: number, unpricedCount: number, discountCents: number, shippingCents: number | null, taxCents: number | null }} order
 */
export function getTotal({ subtotalCents, unpricedCount, discountCents, shippingCents, taxCents }) {
  return {
    cents: Math.max(0, subtotalCents - discountCents) + (shippingCents ?? 0) + (taxCents ?? 0),
    isFinal: unpricedCount === 0 && shippingCents !== null && taxCents !== null,
  };
}
