/** Card data and page helpers for the blog list. Kept apart from lib/blog.ts so the article text never reaches the browser bundle. */
import type { ImageKey } from "./images";

export type BlogEntry = { slug: string; title: string; titleEnd?: string; published: string; image: ImageKey; href: string };

export const POSTS_PER_PAGE = 6;

export const blogPageHref = (page: number) => (page === 1 ? "/blog" : `/blog?page=${page}`);

/** Page number from `?page=`, kept between 1 and `pageCount`. */
export function parseBlogPage(value: string | null, pageCount: number) {
  const page = /^\d+$/.test(value ?? "") ? Number(value) : 1;
  return Math.min(Math.max(page, 1), pageCount);
}

/** Two lines of a card's date badge, e.g. "Jun 12" and "2026". */
export function formatBadgeDate(iso: string) {
  const day = new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return { day, year: iso.slice(0, 4) };
}
