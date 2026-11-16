"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EASE_OUT } from "@/components/motion/Reveal";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowRightIcon, CheckCircleIcon, MinusIcon, PlusIcon } from "@/components/ui/Icons";
import type { Product } from "@/lib/catalog";
import MaterialPlaceholder from "./MaterialPlaceholder";

const MIN_QTY = 1;
const MAX_QTY = 9999;

type ProductShowcaseProps = {
  product: Product;
  categoryName?: string;
};

/**
 * Gallery + purchase panel. Everything here is functional:
 * thumbnails switch the main view, finishes re-tint the preview, quantity is
 * clamped, and "Request a Quote" carries product/finish/quantity to the contact form.
 */
export default function ProductShowcase({ product, categoryName }: ProductShowcaseProps) {
  const [viewIndex, setViewIndex] = useState(0);
  const [finishIndex, setFinishIndex] = useState(0);
  const [quantity, setQuantity] = useState(MIN_QTY);

  const view = product.gallery[viewIndex];
  const finish = product.finishes[finishIndex];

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

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
      {/* Gallery */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
      >
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-neutral-200 shadow-[0_20px_50px_-28px_rgba(33,23,17,0.6)] ring-1 ring-black/5">
          <AnimatePresence initial={false}>
            <motion.div
              key={`${viewIndex}-${finishIndex}`}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            >
              <div
                className="absolute inset-0"
                style={{ filter: finish?.filter, transform: view.zoom ? `scale(${view.zoom})` : undefined }}
              >
                {view.image ? (
                  <Image
                    src={view.image.src}
                    alt={view.image.alt}
                    fill
                    priority={viewIndex === 0}
                    sizes="(min-width: 1024px) 600px, 100vw"
                    className="object-cover"
                  />
                ) : (
                  <MaterialPlaceholder kind={view.placeholder} />
                )}
              </div>
            </motion.div>
          </AnimatePresence>
          <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-3 py-1 text-[11px] font-medium text-white">
            {view.label}
            {finish ? ` · ${finish.name}` : ""}
          </span>
        </div>

        {product.gallery.length > 1 && (
          <ul aria-label="Product images" className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
            {product.gallery.map((item, index) => {
              const active = index === viewIndex;
              return (
                <motion.li
                  key={item.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 + index * 0.08, ease: EASE_OUT }}
                >
                  <button
                    type="button"
                    onClick={() => setViewIndex(index)}
                    aria-label={`Show ${item.label}`}
                    aria-pressed={active}
                    className={`relative block aspect-square w-full overflow-hidden rounded-lg ring-2 ring-offset-2 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${
                      active ? "ring-gold" : "opacity-75 ring-transparent hover:opacity-100"
                    }`}
                  >
                    <span
                      className="absolute inset-0"
                      style={{ filter: finish?.filter, transform: item.zoom ? `scale(${item.zoom})` : undefined }}
                    >
                      {item.image ? (
                        <Image src={item.image.src} alt="" fill sizes="120px" className="object-cover" />
                      ) : (
                        <MaterialPlaceholder kind={item.placeholder} />
                      )}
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
        {categoryName && (
          <p className="text-[11px] font-semibold tracking-[0.16em] text-gold-dark uppercase">{categoryName}</p>
        )}
        <h1
          id="product-title"
          className="mt-2 font-display text-[2rem] leading-[1.12] font-semibold text-espresso sm:text-[2.4rem]"
        >
          {product.name}
        </h1>

        <p className="mt-4 text-[1.35rem] font-semibold text-gold-dark">
          {product.price ?? <span className="text-base font-medium text-neutral-600">Pricing available on request</span>}
        </p>

        <p className="mt-4 max-w-[520px] text-[15px] leading-7 text-neutral-700">{product.shortDescription}</p>

        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5">
          {product.highlights.map((highlight) => (
            <li key={highlight} className="flex items-center gap-1.5 text-[13px] font-medium text-espresso">
              <CheckCircleIcon className="size-4 text-gold" strokeWidth={1.8} />
              {highlight}
            </li>
          ))}
        </ul>

        {product.finishes.length > 0 && (
          <fieldset className="mt-7">
            <legend className="text-[13px] font-semibold text-espresso">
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
                    className="block size-10 rounded-full ring-1 ring-black/10 ring-offset-2 transition-all duration-300 peer-checked:ring-2 peer-checked:ring-gold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gold hover:scale-105 motion-reduce:hover:scale-100"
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

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex h-12 items-center rounded-md border border-neutral-300 bg-white">
            <button
              type="button"
              onClick={() => stepQuantity(-1)}
              disabled={quantity <= MIN_QTY}
              aria-label="Decrease quantity"
              className="flex size-12 items-center justify-center text-espresso transition-colors hover:text-gold-dark disabled:cursor-not-allowed disabled:text-neutral-300"
            >
              <MinusIcon className="size-4" strokeWidth={2} />
            </button>
            <label htmlFor="quantity" className="sr-only">
              Quantity (panels)
            </label>
            <input
              id="quantity"
              type="number"
              inputMode="numeric"
              min={MIN_QTY}
              max={MAX_QTY}
              value={quantity}
              onChange={(event) => setClampedQuantity(event.target.valueAsNumber)}
              className="h-full w-14 [appearance:textfield] bg-transparent text-center text-sm font-semibold text-espresso focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              onClick={() => stepQuantity(1)}
              disabled={quantity >= MAX_QTY}
              aria-label="Increase quantity"
              className="flex size-12 items-center justify-center text-espresso transition-colors hover:text-gold-dark disabled:cursor-not-allowed disabled:text-neutral-300"
            >
              <PlusIcon className="size-4" strokeWidth={2} />
            </button>
          </div>

          <Link href={quoteHref} className={`group flex-1 sm:max-w-[280px] ${buttonClasses("primary", "lg")}`}>
            Request a Quote
            <ArrowRightIcon
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={2}
            />
          </Link>
        </div>
        <p className="mt-3 text-xs text-neutral-500">
          Your selected finish and quantity are added to the quote request.{" "}
          <Link href="/contact" className="font-medium text-gold-dark underline-offset-4 hover:underline">
            Questions? Contact our team
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
