"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CheckCircleIcon, CloseIcon } from "@/components/ui/Icons";
import { dismissToast, startShop, useShop } from "./store";

const VISIBLE_MS = 5000;

/** Starts the cart and favorites store, and shows its short confirmations under the header. */
export default function ShopRuntime() {
  const toast = useShop((state) => state.toast);

  useEffect(() => startShop(), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dismissToast(toast.id), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-3 top-[84px] z-[45] flex justify-center sm:right-6 sm:left-auto lg:top-[100px]">
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto flex w-full max-w-[400px] animate-[mq-rise_350ms_cubic-bezier(0.22,1,0.36,1)] items-center gap-3 rounded-lg border border-gold/50 bg-espresso py-2 pr-2 pl-4 text-white shadow-[0_24px_50px_-18px_rgba(0,0,0,0.7)] motion-reduce:animate-none"
        >
          {toast.tone === "success" && <CheckCircleIcon className="size-5 shrink-0 text-gold" />}
          <p className="min-w-0 flex-1 py-1.5 text-sm leading-5">{toast.message}</p>
          {toast.link && (
            <Link
              href={toast.link.href}
              onClick={() => dismissToast(toast.id)}
              className="shrink-0 rounded-sm px-1 py-2 text-sm font-bold whitespace-nowrap text-gold-light underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-gold"
            >
              {toast.link.label}
            </Link>
          )}
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => dismissToast(toast.id)}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-gold"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
