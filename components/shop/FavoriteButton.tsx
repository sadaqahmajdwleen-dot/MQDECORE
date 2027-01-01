"use client";

import { HeartIcon } from "@/components/ui/Icons";
import { toggleFavorite, useShop } from "./store";

type FavoriteButtonProps = {
  slug: string;
  /** Product name with item code, for the accessible label. */
  name: string;
  /** `icon` sits on a product photo; `full` is the labelled button on product pages. */
  variant?: "icon" | "full";
  className?: string;
};

export default function FavoriteButton({ slug, name, variant = "icon", className = "" }: FavoriteButtonProps) {
  const active = useShop((state) => state.favorites.includes(slug));
  const icon = (
    <HeartIcon
      key={String(active)}
      fill={active ? "currentColor" : "none"}
      className={`size-5 ${active ? "animate-[mq-heart_350ms_ease-out] motion-reduce:animate-none" : ""}`}
    />
  );

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`Favorite: ${name}`}
      title={active ? "Remove from Favorites" : "Add to Favorites"}
      onClick={() => toggleFavorite(slug)}
      className={`flex items-center justify-center transition-[color,background-color,border-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        variant === "icon"
          ? "size-10 rounded-full bg-white/95 shadow-[0_6px_16px_-8px_rgba(21,19,17,0.6)] ring-1 ring-[#e7dfd0] hover:ring-gold"
          : "h-12 gap-2 rounded-[3px] border border-[#d9cfbd] bg-white px-5 text-sm font-semibold hover:border-gold"
      } ${active ? "text-gold-dark" : "text-onyx hover:text-gold-dark"} ${className}`}
    >
      {icon}
      {variant === "full" && "Favorite"}
    </button>
  );
}
