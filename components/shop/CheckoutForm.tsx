"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AddressFieldset from "@/components/account/AddressFieldset";
import { Checkbox, FieldError, SubmitButton, TextField, useActionForm } from "@/components/account/fields";
import ProductMedia from "@/components/products/ProductMedia";
import { buttonClasses } from "@/components/ui/Button";
import { CartIcon } from "@/components/ui/Icons";
import { placeOrder } from "@/lib/account-actions";
import { readAddressFields, validateAddress, validateCustomer, type CustomerFields } from "@/lib/account-validation";
import { loadPage } from "@/lib/load-page";
import type { Address } from "@/lib/server/addresses";
import type { Fulfillment } from "@/lib/shop/fulfillment";
import { cartSignature, describeCart, formatCents, type CartDetail } from "@/lib/shop/pricing";
import type { Destination } from "@/lib/shop/shipping-rates";
import { toStateCode } from "@/lib/shop/us-states.mjs";
import { FulfillmentBadge } from "./FulfillmentBadge";
import OrderTotals from "./OrderTotals";
import PickupInfo from "./PickupInfo";
import { EmptyState, ListSkeleton } from "./ShopPage";
import { syncShop, useShop } from "./store";
import { useShippingQuote } from "./useShippingQuote";

type CheckoutFormProps = {
  addresses: Address[];
  customer: CustomerFields;
  /** Created once per page load, so a double click never places two orders. */
  attempt: string;
};

const NEW = "new";
const canShipTo = (address: Address) => Object.keys(validateAddress(address)).length === 0;

export default function CheckoutForm({ addresses, customer, attempt }: CheckoutFormProps) {
  const ready = useShop((state) => state.ready);
  const cart = useShop((state) => state.cart);
  const details = useMemo(() => describeCart(cart), [cart]);
  const signature = cartSignature(details.lines);
  const ships = details.shipping.length > 0;
  const [addressId, setAddressId] = useState(addresses.find(canShipTo)?.id ?? NEW);
  const isNew = addressId === NEW;
  /** State and ZIP code typed into the new address. */
  const [typed, setTyped] = useState<Destination>({ region: "", postalCode: "" });
  const [service, setService] = useState("");

  const form = useActionForm(placeOrder, (read) => ({
    ...validateCustomer({ firstName: read("firstName"), lastName: read("lastName"), email: read("email"), phone: read("phone") }),
    ...(ships && isNew
      ? validateAddress({ ...readAddressFields(read), fullName: `${read("firstName")} ${read("lastName")}`, phone: read("phone") })
      : {}),
  }));
  const { number, cartChanged } = form.state;

  const saved = addresses.find((address) => address.id === addressId);
  const destination = saved ? { region: toStateCode(saved.region), postalCode: saved.postalCode } : typed;
  const quote = useShippingQuote(ships ? destination : null, signature, form.state);
  const options = quote.status === "ready" ? quote.options : [];
  const option = options.find((item) => item.service === service) ?? options[0];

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
  const heading = "font-display text-2xl font-semibold text-espresso";
  const radioClass = "mt-1 size-[18px] shrink-0 accent-gold-dark";
  const radio = (value: string) => ({
    type: "radio" as const,
    name: "addressId",
    value,
    checked: addressId === value,
    onChange: () => setAddressId(value),
    className: radioClass,
  });

  return (
    <form {...form.formProps} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10">
      <input type="hidden" name="attempt" value={attempt} />
      <input type="hidden" name="signature" value={signature} />
      {/* The server calculates the price again and only accepts the one shown here. */}
      <input type="hidden" name="shippingCents" value={option ? String(option.cents) : ""} />

      <div className="space-y-6">
        <section aria-labelledby="customer-title" className={panel}>
          <h2 id="customer-title" className={heading}>
            Customer information
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField {...form.field("firstName", customer.firstName)} label="First name" autoComplete="given-name" />
            <TextField {...form.field("lastName", customer.lastName)} label="Last name" autoComplete="family-name" />
            <TextField {...form.field("email", customer.email)} type="email" label="Email address" autoComplete="email" />
            <TextField {...form.field("phone", customer.phone)} type="tel" label="Phone number" autoComplete="tel" />
          </div>
        </section>

        {ships && (
          <fieldset className={panel}>
            <legend className={`float-left mb-5 w-full ${heading}`}>Shipping address</legend>
            <div className="clear-both space-y-3">
              {addresses.map((address) => (
                <label key={address.id} className={choice}>
                  <input {...radio(address.id)} disabled={!canShipTo(address)} />
                  <span className="min-w-0 text-[15px] leading-6 text-ink">
                    <span className="block font-bold">{address.fullName}</span>
                    {[address.line1, address.line2, address.city, address.region, address.postalCode, address.country].filter(Boolean).join(", ")}
                    <span className="block text-ink-soft">{address.phone}</span>
                    {!canShipTo(address) && (
                      <span className="block text-ink-soft">We can&apos;t ship here. Shipping needs a complete address in one of the 50 U.S. states.</span>
                    )}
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
              {/* Stays in the page while a saved address is chosen, so nothing typed is lost. Disabled fields are not sent. */}
              <fieldset
                disabled={!isNew}
                hidden={!isNew}
                aria-label="New address"
                className={addresses.length > 0 ? "pt-3" : ""}
                onChange={(event) => {
                  const { name, value } = event.target as unknown as HTMLInputElement;
                  if (name === "region" || name === "postalCode") setTyped((current) => ({ ...current, [name]: value.trim() }));
                }}
              >
                <div className="space-y-4">
                  <AddressFieldset field={form.field} initial={{}} withContact={false} />
                  <Checkbox name="saveAddress" defaultChecked>
                    Save this address to my account
                  </Checkbox>
                </div>
              </fieldset>
            </div>
          </fieldset>
        )}

        {ships && (
          <fieldset className={panel}>
            <legend className={`float-left mb-4 w-full ${heading}`}>Shipping method</legend>
            <div aria-live="polite" className="clear-both space-y-3 text-base leading-7 text-ink">
              {quote.status === "incomplete" && <p>Enter your state and ZIP code to see the shipping options.</p>}
              {quote.status === "loading" && <p>Checking shipping options…</p>}
              {quote.status === "failed" && <p>We could not load the shipping options. Please check your connection and reload the page.</p>}
              {quote.status === "ready" && options.length === 0 && (
                <p>
                  Our team confirms the shipping price for your order with you before you pay. It is not included in the total yet.
                </p>
              )}
              {options.map((item) => (
                <label key={item.service} className={choice}>
                  <input
                    type="radio"
                    name="shippingOption"
                    value={item.id}
                    checked={item === option}
                    onChange={() => setService(item.service)}
                    className={radioClass}
                  />
                  <span className="flex flex-1 flex-wrap justify-between gap-x-4 text-[15px] leading-6">
                    <span>
                      <span className="block font-bold">{item.label}</span>
                      <span className="text-ink-soft">{item.carrier}</span>
                    </span>
                    <span className="font-bold tabular-nums">{formatCents(item.cents)}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {details.pickup.length > 0 && (
          <section aria-labelledby="pickup-title" className={panel}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h2 id="pickup-title" className={heading}>
                Local pickup
              </h2>
              <FulfillmentBadge type="pickup" />
            </div>
            <p className="mt-3 text-base leading-7 text-ink">
              You collect {details.pickupCount === 1 ? "this item" : `these ${details.pickupCount} items`} in person. They cannot be shipped and have
              no shipping charge.
            </p>
            <ul className="mt-2 list-disc pl-5 text-[15px] leading-7 text-ink">
              {details.pickup.map((line) => (
                <li key={`${line.slug}|${line.finish}`}>
                  {line.quantity} × {[line.product.name, line.product.code, line.finish].filter(Boolean).join(", ")}
                </li>
              ))}
            </ul>
            <PickupInfo className="mt-3 text-base leading-7 text-ink" />
          </section>
        )}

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
            For example measurements, access to the building or a good time to call.
          </p>
          <FieldError id="notes-error" error={form.errors.notes} />
        </section>

        <section aria-labelledby="payment-title" className={panel}>
          <h2 id="payment-title" className="font-display text-2xl font-semibold text-espresso">
            Payment
          </h2>
          <p className="mt-2 text-base leading-7 text-ink">
            You pay nothing now. After you place the order, our team contacts you to confirm availability, the final total and how you would
            like to pay.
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
        <div
          role="group"
          aria-label="Items in this order"
          tabIndex={0}
          className="scroll-slim my-5 max-h-[360px] space-y-6 overflow-y-auto pr-1 focus-visible:outline-2 focus-visible:outline-gold"
        >
          <ReviewGroup type="shipping" title="Shipping items" lines={details.shipping} />
          <ReviewGroup type="pickup" title="Local pickup items" lines={details.pickup} />
        </div>
        <div className="border-t border-[#e2d9c8] pt-5">
          <OrderTotals
            {...details}
            shippingCents={option?.cents ?? null}
            shippingNote={quote.status === "incomplete" ? "Enter your address" : quote.status === "loading" ? "Checking…" : undefined}
          />
        </div>
        {form.message && <div className="mt-5">{form.message}</div>}
        <SubmitButton
          pending={form.pending || Boolean(number)}
          disabled={quote.status === "loading" && ships}
          pendingLabel="Placing your order…"
          className="mt-6 w-full"
        >
          Place Order
        </SubmitButton>
      </section>
    </form>
  );
}

function ReviewGroup({ type, title, lines }: { type: Fulfillment; title: string; lines: CartDetail[] }) {
  if (lines.length === 0) return null;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[15px] font-bold text-espresso">{title}</h3>
        <FulfillmentBadge type={type} />
      </div>
      <ul aria-label={title} className="space-y-4">
        {lines.map(({ product, finish, quantity, unitCents }) => (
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
    </div>
  );
}
