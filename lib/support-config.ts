/**
 * Customer-support channel configuration (WhatsApp button + AI chat widget).
 *
 * WHATSAPP — the official company number (+1 331-280-2344) is configured in
 * `.env.local` (git-ignored); set the same variable on the hosting platform:
 *
 *   NEXT_PUBLIC_WHATSAPP_NUMBER=13312802344
 *
 * Use the full international number, digits only (country code first, no "+",
 * spaces or leading zeros) — the format https://wa.me/ expects. It is inlined
 * at build time, so rebuild after changing it. Until it is set, the button is
 * hidden in production and shown as a non-clickable preview in development.
 */

export const whatsappPrefill =
  "Hello MQ Modern Decor, I would like to know more about your products and request a quote.";

/** Digits of the configured number, or `null` when it is missing or invalid. */
function getWhatsAppDigits(): string | null {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const digits = raw.replace(/[\s()+-]/g, "");
  // E.164 allows up to 15 digits; anything else is treated as not configured.
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

/** The number as people read it, e.g. "+1 331-280-2344". */
export function getWhatsAppLabel(): string | null {
  const digits = getWhatsAppDigits();
  return digits && `+${digits.replace(/^1(\d{3})(\d{3})(\d{4})$/, "1 $1-$2-$3")}`;
}

/**
 * Returns the wa.me URL, or `null` when no valid number is configured.
 * `message` overrides the default greeting (e.g. a product inquiry).
 */
export function getWhatsAppUrl(message: string = whatsappPrefill): string | null {
  const digits = getWhatsAppDigits();
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
