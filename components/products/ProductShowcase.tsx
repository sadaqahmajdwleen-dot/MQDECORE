"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import ProductGallery from "@/components/products/detail/ProductGallery";
import Stars from "@/components/products/detail/Stars";
import AddToCartButton from "@/components/shop/AddToCartButton";
import { FulfillmentNotice } from "@/components/shop/FulfillmentBadge";
import QuantityStepper from "@/components/shop/QuantityStepper";
import { toggleFavorite, useShop } from "@/components/shop/store";
import { CheckIcon, FileTextIcon, HeartIcon, WhatsAppIcon } from "@/components/ui/Icons";
import Tabs, { type TabItem } from "@/components/ui/Tabs";
import type { Product } from "@/lib/catalog";
import { getWhatsAppUrl } from "@/lib/support-config";

type ProductShowcaseProps = {
  product: Product;
  /** Confirmed unit price, or null when it is on request. */
  unitCents: number | null;
  rating: { average: number; count: number } | null;
  /** Patterned sheets and tiles: photos fill the frame. */
  surface: boolean;
  /** Panels are server-rendered. The one with id "reviews" opens from the rating. */
  tabs: TabItem[];
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const textLink =
  "inline-flex items-center gap-2 rounded-sm py-1 transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark";

/** Gallery, buying panel and information tabs. Cart, quote and WhatsApp all carry the chosen finish and quantity. */
export default function ProductShowcase({ product, unitCents, rating, surface, tabs }: ProductShowcaseProps) {
  const [finishIndex, setFinishIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState(0);
  const tabsRef = useRef<HTMLElement>(null);
  const favorite = useShop((state) => state.favorites.includes(product.slug));

  const finish = product.finishes[finishIndex];
  const fullName = `${product.name}${product.code ? ` (${product.code})` : ""}`;
  const codes = product.codes ?? (product.code ? [product.code] : []);
  const features = product.features ?? product.highlights;
  const [amount, unit] = product.price?.split(/\s*\/\s*/) ?? [];

  const quoteHref = `/contact?${new URLSearchParams({
    product: product.slug,
    ...(finish ? { finish: finish.name } : {}),
    qty: String(quantity),
  }).toString()}#contact-form`;

  const whatsappHref = getWhatsAppUrl(
    [
      `Hello MQ Modern Decor, I'm interested in ${product.name}`,
      product.code ? ` (item code ${product.code})` : "",
      finish ? `, finish: ${finish.name}` : "",
      `. Quantity: ${quantity}. Could you share pricing and availability?`,
    ].join(""),
  );

  const openReviews = () => {
    setTab(tabs.findIndex((item) => item.id === "reviews"));
    tabsRef.current?.scrollIntoView();
  };

  return (
    <div className="min-w-0">
      <div className="grid gap-8 md:grid-cols-2 md:gap-9 lg:gap-11">
        <ProductGallery product={product} fullName={fullName} surface={surface} />

        <div className="hero-enter min-w-0" style={{ "--d": "100ms" } as CSSProperties}>
          <h1 id="product-title" className="text-[1.65rem] leading-tight font-bold text-balance text-ink lg:text-[1.8rem]">
            {product.name}
          </h1>

          <button type="button" onClick={openReviews} className={`${textLink} mt-2.5 text-base text-ink-soft`}>
            <Stars value={rating?.average ?? 0} />
            {rating ? `${rating.average.toFixed(1)} (${rating.count} ${rating.count === 1 ? "review" : "reviews"})` : "No reviews yet"}
          </button>

          <p className="mt-3 text-[2.1rem] leading-tight font-bold text-navy tabular-nums">
            {amount ?? <span className="text-2xl">Price on request</span>}
            {unit && <span className="text-base font-normal text-ink-soft"> / {unit}</span>}
          </p>

          {codes.length > 0 && (
            <p className="mt-2 text-sm text-ink-soft">
              {codes.length === 1 ? "Item code" : "Item codes"}: <span className="font-bold text-ink tabular-nums">{codes.join(", ")}</span>
            </p>
          )}

          {product.description.length > 0 && <p className="mt-4 text-base leading-7 text-pretty text-ink">{product.shortDescription}</p>}

          {features.length > 0 && (
            <ul className="mt-5 space-y-3">
              {features.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-base text-ink">
                  <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold text-on-gold">
                    <CheckIcon className="size-3.5" strokeWidth={2.6} />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          )}

          {product.finishes.length > 0 && (
            <fieldset className="mt-6">
              <legend className="text-sm font-bold text-ink">
                Finish: <span className="font-normal text-ink-soft">{finish?.name}</span>
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-3">
                {product.finishes.map((item, index) => (
                  <label key={item.name} className="cursor-pointer" title={item.name}>
                    <input
                      type="radio"
                      name="finish"
                      value={item.name}
                      checked={index === finishIndex}
                      onChange={() => setFinishIndex(index)}
                      className="peer sr-only"
                    />
                    <span className="sr-only">{item.name}</span>
                    <span
                      aria-hidden="true"
                      className="block size-8 rounded-full ring-1 ring-black/15 ring-offset-2 ring-offset-cream transition-shadow duration-300 peer-checked:ring-2 peer-checked:ring-gold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gold-dark hover:ring-gold"
                      style={{ backgroundColor: item.swatch }}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              label="Quantity"
              size="lg"
              className="rounded-xl! [&_button]:transition [&_button]:active:scale-90"
            />
            <div className="min-w-[180px] flex-1">
              <AddToCartButton
                slug={product.slug}
                name={product.name}
                finish={finish?.name}
                quantity={quantity}
                className="h-12 w-full rounded-xl px-6 text-base shadow-[0_14px_26px_-16px_rgba(122,92,42,0.9)] active:scale-[0.98] motion-safe:[&>svg]:animate-[mq-heart_350ms_ease-out]"
              />
              <button
                type="button"
                onClick={() => void toggleFavorite(product.slug)}
                className={`${textLink} mx-auto mt-2 flex! text-base text-ink`}
              >
                <HeartIcon
                  key={String(favorite)}
                  fill={favorite ? "currentColor" : "none"}
                  className={`size-[18px] ${favorite ? "text-gold-dark motion-safe:animate-[mq-heart_350ms_ease-out]" : ""}`}
                />
                {favorite ? "In Your Wishlist" : "Add to Wishlist"}
              </button>
            </div>
          </div>

          {unitCents !== null && quantity > 1 && (
            <motion.p key={quantity} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="mt-1 text-base text-ink-soft tabular-nums">
              {quantity} × {usd.format(unitCents / 100)} = <strong className="text-navy">{usd.format((unitCents * quantity) / 100)}</strong>
            </motion.p>
          )}

          <FulfillmentNotice product={product} className="mt-5" />

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-[#e0d3bc] pt-3 text-base text-ink">
            <Link href={quoteHref} className={textLink}>
              <FileTextIcon className="size-[18px] text-gold-dark" />
              Request a Quote
            </Link>
            {whatsappHref && (
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={textLink}>
                <WhatsAppIcon className="size-[18px] text-[#0b6b5f]" />
                Ask on WhatsApp
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <section ref={tabsRef} aria-label="Product details" className="mt-9 lg:mt-10">
        <Tabs label="Product information" tabs={tabs} active={tab} onActiveChange={setTab} />
      </section>
    </div>
  );
}
