"use client";

import { useEffect, useState } from "react";
import { CartIcon, CheckIcon } from "@/components/ui/Icons";
import { addToCart } from "./store";

type AddToCartButtonProps = {
  slug: string;
  name: string;
  /** Item code, for the accessible label: many products share a name. */
  code?: string;
  finish?: string;
  quantity?: number;
  className?: string;
};

/** Adds a product and briefly confirms on the button itself. */
export default function AddToCartButton({ slug, name, code, finish = "", quantity = 1, className = "" }: AddToCartButtonProps) {
  const [added, setAdded] = useState(0);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(0), 1600);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <button
      type="button"
      aria-label={`Add to Cart: ${name}${code ? ` (${code})` : ""}`}
      onClick={() => {
        setAdded((count) => count + 1);
        void addToCart({ slug, finish, quantity }, name);
      }}
      className={`flex items-center justify-center gap-2 bg-gold font-semibold text-on-gold transition-colors duration-300 hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark ${className}`}
    >
      {added ? <CheckIcon className="size-4" strokeWidth={2.2} /> : <CartIcon className="size-4" strokeWidth={1.8} />}
      {added ? "Added" : "Add to Cart"}
    </button>
  );
}
