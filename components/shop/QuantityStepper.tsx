"use client";

import { useState } from "react";
import { MinusIcon, PlusIcon } from "@/components/ui/Icons";
import { clampQuantity, MAX_QUANTITY } from "@/lib/shop/types";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  /** Accessible label of the number field. */
  label: string;
  size?: "md" | "lg";
  className?: string;
};

const button =
  "flex h-full items-center justify-center text-onyx transition-colors hover:text-antique-deep focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:text-neutral-300";

/** Minus, number field, plus. Typing may pass through an empty field; it is applied on Enter or when leaving. */
export default function QuantityStepper({ value, onChange, label, size = "md", className = "" }: QuantityStepperProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const width = size === "lg" ? "w-12" : "w-11";

  const commit = () => {
    if (draft === null) return;
    setDraft(null);
    const next = Number(draft);
    if (draft.trim() && Number.isFinite(next) && clampQuantity(next) !== value) onChange(clampQuantity(next));
  };

  return (
    <div className={`flex items-center self-start rounded-[3px] border border-[#d9cfbd] bg-white ${size === "lg" ? "h-12" : "h-11"} ${className}`}>
      <button type="button" onClick={() => onChange(clampQuantity(value - 1))} disabled={value <= 1} aria-label={`Decrease: ${label}`} className={`${button} ${width}`}>
        <MinusIcon className="size-4" strokeWidth={2} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_QUANTITY}
        aria-label={label}
        value={draft ?? value}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => event.key === "Enter" && commit()}
        className="h-full w-14 [appearance:textfield] bg-transparent text-center text-base font-semibold text-onyx tabular-nums focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold sm:text-sm [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onChange(clampQuantity(value + 1))}
        disabled={value >= MAX_QUANTITY}
        aria-label={`Increase: ${label}`}
        className={`${button} ${width}`}
      >
        <PlusIcon className="size-4" strokeWidth={2} />
      </button>
    </div>
  );
}
