"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { EASE_OUT } from "@/components/motion/Reveal";
import { ArrowLeftIcon, ArrowRightIcon, CheckCircleIcon, MinusIcon, PlusIcon, WhatsAppIcon } from "@/components/ui/Icons";
import type { Product } from "@/lib/catalog";
import { getWhatsAppUrl } from "@/lib/support-config";
import ProductMedia from "./ProductMedia";

const MIN_QTY = 1;
const MAX_QTY = 9999;

type ProductShowcaseProps = {
  product: Product;
  categoryName?: string;
  collectionName?: string;
};

/**
 * Gallery + inquiry panel. Everything here is functional: thumbnails switch
 * the main view, finishes re-tint the preview (legacy panel lines), quantity
 * is clamped, and both “Request a Quote” and the WhatsApp inquiry carry the
 * product, item code and quantity.
 */
export default function ProductShowcase({ product, categoryName, collectionName }: ProductShowcaseProps) {
  const [viewIndex, setViewIndex] = useState(0);
  const [finishIndex, setFinishIndex] = useState(0);
  const [quantity, setQuantity] = useState(MIN_QTY);

  const view = product.gallery[viewIndex];
  const finish = product.finishes[finishIndex];
  const isPhoto = Boolean(view?.image);
  const codes = product.codes ?? (product.code ? [product.code] : []);

  const clamp = (value: number) => Math.min(MAX_QTY, Math.max(MIN_QTY, Math.round(value)));
  const setClampedQuantity = (value: number) => {
    if (Number.isNaN(value)) return;
    setQuantity(clamp(value));
  };
  // Functional update so rapid repeated clicks are never lost.
  const stepQuantity = (delta: 1 | -1) => setQuantity((current) => clamp(current + delta));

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

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
      {/* Gallery */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
      >
        <div
          className={`relative aspect-square overflow-hidden rounded-md ring-1 ring-[#e7dfd0] shadow-[0_24px_60px_-36px_rgba(21,19,17,0.6)] ${
            isPhoto ? "bg-white" : "bg-neutral-200"
          }`}
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={`${viewIndex}-${finishIndex}`}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
            >
              <div
                className="absolute inset-0"
                style={{ filter: finish?.filter, transform: view.zoom ? `scale(${view.zoom})` : undefined }}
              >
                <ProductMedia view={view} priority={viewIndex === 0} sizes="(min-width: 1024px) 620px, 100vw" />
              </div>
            </motion.div>
          </AnimatePresence>
          <span className="pointer-events-none absolute inset-3 rounded-[3px] border border-antique/20" aria-hidden="true" />
          {!isPhoto && (
            <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-3 py-1 text-[11px] font-medium text-white">
              {view.label}
              {finish ? ` · ${finish.name}` : ""}
            </span>
          )}
        </div>

        {product.gallery.length > 1 && (
          <ul aria-label="Product images" className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
            {product.gallery.map((item, index) => {
              const active = index === viewIndex;
              return (
                <motion.li
                  key={`${item.label}-${index}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 + index * 0.08, ease: EASE_OUT }}
                >
                  <button
                    type="button"
                    onClick={() => setViewIndex(index)}
                    aria-label={`Show image ${index + 1}: ${item.image?.alt ?? item.label}`}
                    aria-pressed={active}
                    className={`relative block aspect-square w-full overflow-hidden rounded-[4px] bg-white ring-2 ring-offset-2 ring-offset-linen transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique ${
                      active ? "ring-antique" : "opacity-75 ring-transparent hover:opacity-100"
                    }`}
                  >
                    <span
                      className="absolute inset-0"
                      style={{ filter: finish?.filter, transform: item.zoom ? `scale(${item.zoom})` : undefined }}
                    >
                      <ProductMedia view={item} sizes="120px" alt="" />
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        )}
      </motion.div>

      {/* Product information */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.15, ease: EASE_OUT }}
        className="lg:pt-2"
      >
        <Link
          href="/products#catalog"
          className="group inline-flex items-center gap-2 text-[12.5px] font-semibold text-neutral-600 transition-colors hover:text-antique-deep"
        >
          <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={2} />
          Back to Products
        </Link>

        <p className="mt-6 text-[11px] font-semibold tracking-[0.2em] text-antique-deep uppercase">
          {[collectionName, categoryName].filter(Boolean).join(" · ")}
        </p>
        <h1
          id="product-title"
          className="mt-3 font-display text-[2rem] leading-[1.12] font-semibold text-balance text-onyx sm:text-[2.5rem]"
        >
          {product.name}
        </h1>

        {codes.length > 0 && (
          <p className="mt-3 text-[13px] text-neutral-600">
            {codes.length === 1 ? "Item code" : "Item codes"}:{" "}
            <span className="font-semibold tracking-wide text-onyx tabular-nums">{codes.join(", ")}</span>
          </p>
        )}

        <span aria-hidden="true" className="mt-6 block h-px w-14 bg-antique" />

        <p className="mt-6 text-[1.1rem] font-semibold text-onyx">
          {product.price ?? <span className="text-[15px] font-medium text-neutral-600">Pricing available on request</span>}
        </p>

        {product.description.length > 0 && (
          <p className="mt-4 max-w-[540px] text-[15px] leading-7 text-neutral-700">{product.shortDescription}</p>
        )}

        {product.highlights.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5">
            {product.highlights.map((highlight) => (
              <li key={highlight} className="flex items-center gap-1.5 text-[13px] font-medium text-onyx">
                <CheckCircleIcon className="size-4 text-antique" strokeWidth={1.8} />
                {highlight}
              </li>
            ))}
          </ul>
        )}

        {product.finishes.length > 0 && (
          <fieldset className="mt-7">
            <legend className="text-[13px] font-semibold text-onyx">
              Finish: <span className="font-normal text-neutral-600">{finish?.name}</span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-3">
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
                    className="block size-10 rounded-full ring-1 ring-black/10 ring-offset-2 transition-all duration-300 peer-checked:ring-2 peer-checked:ring-antique peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-antique hover:scale-105 motion-reduce:hover:scale-100"
                    style={{ backgroundColor: item.swatch }}
                  />
                </label>
              ))}
            </div>
            <p className="mt-2 text-[11.5px] text-neutral-500">
              Finish previews are indicative. Please confirm availability with our team.
            </p>
          </fieldset>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex h-12 items-center self-start rounded-[3px] border border-[#d9cfbd] bg-white">
            <button
              type="button"
              onClick={() => stepQuantity(-1)}
              disabled={quantity <= MIN_QTY}
              aria-label="Decrease quantity"
              className="flex size-12 items-center justify-center text-onyx transition-colors hover:text-antique-deep disabled:cursor-not-allowed disabled:text-neutral-300"
            >
              <MinusIcon className="size-4" strokeWidth={2} />
            </button>
            <label htmlFor="quantity" className="sr-only">
              Quantity
            </label>
            <input
              id="quantity"
              type="number"
              inputMode="numeric"
              min={MIN_QTY}
              max={MAX_QTY}
              value={quantity}
              onChange={(event) => setClampedQuantity(event.target.valueAsNumber)}
              className="h-full w-14 [appearance:textfield] bg-transparent text-center text-sm font-semibold text-onyx focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              onClick={() => stepQuantity(1)}
              disabled={quantity >= MAX_QTY}
              aria-label="Increase quantity"
              className="flex size-12 items-center justify-center text-onyx transition-colors hover:text-antique-deep disabled:cursor-not-allowed disabled:text-neutral-300"
            >
              <PlusIcon className="size-4" strokeWidth={2} />
            </button>
          </div>

          <Link
            href={quoteHref}
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-[3px] bg-onyx sm:flex-1 px-7 text-sm font-semibold text-champagne transition-[background-color,box-shadow] duration-300 hover:bg-walnut-brown hover:shadow-[0_14px_30px_-16px_rgba(21,19,17,0.8)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-antique sm:max-w-[260px]"
          >
            Request a Quote
            <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
          </Link>
        </div>

        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[3px] border border-[#25D366]/60 bg-white px-6 text-sm font-semibold text-[#128C7E] transition-colors duration-300 hover:bg-[#25D366] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128C7E] sm:w-auto"
          >
            <WhatsAppIcon className="size-5" />
            Ask about this product on WhatsApp
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}

        <p className="mt-4 text-xs text-neutral-500">
          Your product, item code and quantity are added to the inquiry.{" "}
          <Link href="/contact" className="font-medium text-antique-deep underline-offset-4 hover:underline">
            Questions? Contact our team
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
