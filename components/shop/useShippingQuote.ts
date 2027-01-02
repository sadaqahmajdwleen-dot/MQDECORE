"use client";

import { useEffect, useState } from "react";
import type { Destination, ShippingOption } from "@/lib/shop/shipping-rates";
import { isZip, isZipInState } from "@/lib/shop/us-states.mjs";

type Quote = { status: "incomplete" | "loading" | "failed" } | { status: "ready"; options: ShippingOption[] };

/**
 * Asks the server for shipping prices, again whenever the address or the cart
 * changes. `refresh` is any value that changes when the price must be checked again.
 */
export function useShippingQuote(to: Destination | null, cart: string, refresh: unknown): Quote {
  const complete = to !== null && isZip(to.postalCode) && isZipInState(to.postalCode, to.region);
  const body = complete ? JSON.stringify(to) : "";
  // The answer is only used for the exact question it belongs to.
  const [answer, setAnswer] = useState<{ body: string; cart: string; refresh: unknown; quote: Quote } | null>(null);

  useEffect(() => {
    if (!body || !cart) return;
    const controller = new AbortController();
    const finish = (quote: Quote) => controller.signal.aborted || setAnswer({ body, cart, refresh, quote });
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/shipping", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(String(response.status));
        const { options } = (await response.json()) as { options: ShippingOption[] };
        finish({ status: "ready", options });
      } catch {
        finish({ status: "failed" });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [body, cart, refresh]);

  if (!body) return { status: "incomplete" };
  return answer && answer.body === body && answer.cart === cart && answer.refresh === refresh ? answer.quote : { status: "loading" };
}
