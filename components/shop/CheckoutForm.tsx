"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AddressFieldset from "@/components/account/AddressFieldset";
import { Checkbox, FieldError, SubmitButton, useActionForm } from "@/components/account/fields";
import ProductMedia from "@/components/products/ProductMedia";
import { buttonClasses } from "@/components/ui/Button";
import { CartIcon } from "@/components/ui/Icons";
import { placeOrder } from "@/lib/account-actions";
import { validateAddress, type AddressFields } from "@/lib/account-validation";
import { loadPage } from "@/lib/load-page";
import type { Address } from "@/lib/server/addresses";
import { cartSignature, describeCart, formatCents } from "@/lib/shop/pricing";
import OrderTotals from "./OrderTotals";
import { EmptyState, ListSkeleton } from "./ShopPage";
import { syncShop, useShop } from "./store";

type CheckoutFormProps = {
  addresses: Address[];
  contact: { fullName: string; phone: string };
  /** Created once per page load, so a double click never places two orders. */
  attempt: string;
};

const NEW = "new";

export default function CheckoutForm({ addresses, contact, attempt }: CheckoutFormProps) {
  const ready = useShop((state) => state.ready);
  const cart = useShop((state) => state.cart);
  const details = useMemo(() => describeCart(cart), [cart]);
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? NEW);
  const isNew = addressId === NEW;

  const form = useActionForm(placeOrder, (read) =>
    isNew
      ? validateAddress(
          Object.fromEntries(
            ["fullName", "phone", "line1", "line2", "city", "region", "postalCode", "country"].map((name) => [name, read(name)]),
          ) as AddressFields,
        )
      : {},
  );
  const { number, cartChanged } = form.state;

  useEffect(() => {
    // A full load gives the order page and the header fresh data.
    if (number) loadPage(`/account/orders/${number}?placed=1`);
  }, [number]);
  useEffect(() => {
    if (cartChanged) void syncShop();
  }, [cartChanged, form.state]);
  useEffect(() => {
    // Coming back after ordering must not reuse this page's attempt.
    const onShow = (event: PageTransitionEvent) => event.persisted && window.location.reload();
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  if (!ready) return <ListSkeleton />;
  if (details.lines.length === 0 && !number && !form.pending) {
    return (
      <EmptyState icon={<CartIcon className="size-9" />} title="Your cart is empty" text="Add a product before you check out.">
        <Link href="/products/all" className={buttonClasses("primary", "lg")}>
          Browse All Products
        </Link>
      </EmptyState>
    );
  }

  const panel = "rounded-lg bg-white p-5 ring-1 ring-[#e7dfd0] sm:p-7";
  const choice =
    "flex cursor-pointer items-start gap-3 rounded-[6px] border border-[#ded4c4] p-4 transition-colors hover:border-gold has-checked:border-gold-dark has-checked:bg-[#faf5ea] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold";
  const radio = (value: string) => ({
    type: "radio" as const,
    name: "addressId",
    value,
    checked: addressId === value,
    onChange: () => setAddressId(value),
    className: "mt-1 size-[18px] shrink-0 accent-gold-dark",
  });

  return (
    <form {...form.formProps} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10">
      <input type="hidden" name="attempt" value={attempt} />
      <input type="hidden" name="signature" value={cartSignature(details.lines)} />

      <div className="space-y-6">
        <fieldset className={panel}>
          <legend className="float-left mb-5 w-full font-display text-2xl font-semibold text-espresso">Delivery address</legend>
          <div className="clear-both space-y-3">
            {addresses.map((address) => (
              <label key={address.id} className={choice}>
                <input {...radio(address.id)} />
                <span className="min-w-0 text-[15px] leading-6 text-ink">
                  <span className="block font-bold">{address.fullName}</span>
                  {[address.line1, address.line2, address.city, address.region, address.postalCode, address.country].filter(Boolean).join(", ")}
                  <span className="block text-ink-soft">{address.phone}</span>
                </span>
              </label>
            ))}
            {addresses.length > 0 && (
              <label className={choice}>
                <input {...radio(NEW)} />
                <span className="text-[15px] leading-6 font-bold text-ink">Use a new address</span>
              </label>
            )}
            {addresses.length === 0 && <input type="hidden" name="addressId" value={NEW} />}
            {isNew && (
              <div className={`space-y-4 ${addresses.length > 0 ? "pt-3" : ""}`}>
                <AddressFieldset field={form.field} initial={contact} />
                <Checkbox name="saveAddress" defaultChecked>
                  Save this address to my account
                </Checkbox>
              </div>
            )}
          </div>
        </fieldset>

        <section aria-labelledby="notes-title" className={panel}>
          <h2 id="notes-title" className="font-display text-2xl font-semibold text-espresso">
            Order notes <span className="font-sans text-[15px] font-normal text-ink-soft">(optional)</span>
          </h2>
          <textarea
            name="notes"
            rows={4}
            maxLength={1000}
            aria-labelledby="notes-title"
            aria-invalid={Boolean(form.errors.notes) || undefined}
            aria-describedby="notes-hint"
            defaultValue={form.state.values?.notes}
            className="mt-4 block w-full rounded-[6px] border border-[#ded4c4] bg-white p-4 text-base leading-6 text-ink hover:border-gold focus:border-gold-dark focus:ring-2 focus:ring-gold/30 focus:outline-none"
          />
          <p id="notes-hint" className="mt-1.5 text-[13px] text-ink-soft">
            For example measurements, a delivery date or access to the building.
          </p>
          <FieldError id="notes-error" error={form.errors.notes} />
        </section>

        <section aria-labelledby="payment-title" className={panel}>
          <h2 id="payment-title" className="font-display text-2xl font-semibold text-espresso">
            Payment
          </h2>
          <p className="mt-2 text-base leading-7 text-ink">
            You pay nothing now. After you place the order, our team contacts you to confirm availability, any prices on request,
            delivery and how you would like to pay.
          </p>
        </section>
      </div>

      <section aria-labelledby="review-title" className="rounded-lg border-t-2 border-gold bg-white p-6 ring-1 ring-[#e7dfd0] lg:sticky lg:top-28">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="review-title" className="font-display text-2xl font-semibold text-espresso">
            Your order
          </h2>
          <Link href="/cart" className="rounded-sm text-[15px] font-bold text-gold-dark underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-gold">
            Edit cart
          </Link>
        </div>
        <ul
          aria-label="Items in this order"
          tabIndex={0}
          className="scroll-slim my-5 max-h-[300px] space-y-4 overflow-y-auto pr-1 focus-visible:outline-2 focus-visible:outline-gold"
        >
          {details.lines.map(({ product, finish, quantity, unitCents }) => (
            <li key={`${product.slug}|${finish}`} className="flex items-center gap-3 text-[15px] leading-5">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-[4px] bg-white ring-1 ring-[#e7dfd0]">
                <ProductMedia view={product.gallery[0]} sizes="56px" alt="" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-espresso">{product.name}</span>
                <span className="block text-[13px] text-ink-soft">{[product.code, finish, `Quantity ${quantity}`].filter(Boolean).join(", ")}</span>
              </span>
              <span className="text-right tabular-nums">{unitCents === null ? "On request" : formatCents(unitCents * quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-[#e2d9c8] pt-5">
          <OrderTotals {...details} />
        </div>
        {form.message && <div className="mt-5">{form.message}</div>}
        <SubmitButton pending={form.pending || Boolean(number)} pendingLabel="Placing your order…" className="mt-6 w-full">
          Place Order
        </SubmitButton>
      </section>
    </form>
  );
}
