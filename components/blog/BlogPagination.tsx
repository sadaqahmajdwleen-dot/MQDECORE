import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";
import { blogPageHref } from "@/lib/blog-list";

const shape =
  "flex size-12 items-center justify-center rounded-full border text-[17px] font-bold tabular-nums transition-[color,background-color,border-color,box-shadow] duration-300";
const idle =
  "border-[#dcc79c] bg-[#fffdf8] text-ink hover:border-gold hover:bg-[#f6e3c3] hover:shadow-[0_8px_18px_-10px_rgba(122,92,42,0.7)]";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark";

type BlogPaginationProps = { page: number; pageCount: number; onChange: (page: number) => void };

/** Real links (`/blog?page=2`), so pages can be shared, opened in a new tab and crawled. */
export default function BlogPagination({ page, pageCount, onChange }: BlogPaginationProps) {
  if (pageCount < 2) return null;

  const follow = (target: number) => (event: MouseEvent) => {
    // Leave "open in new tab" and similar to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onChange(target);
  };

  const arrow = (target: number, label: string, icon: ReactNode) =>
    target < 1 || target > pageCount ? (
      <span role="link" aria-disabled="true" aria-label={label} className={`${shape} cursor-not-allowed border-[#dcc79c] bg-[#fffdf8] text-ink opacity-40`}>
        {icon}
      </span>
    ) : (
      <Link href={blogPageHref(target)} prefetch={false} aria-label={label} onClick={follow(target)} className={`${shape} ${idle} ${focus}`}>
        {icon}
      </Link>
    );

  return (
    <nav aria-label="Blog pages" className="mt-8">
      <ul className="flex items-center justify-center gap-2.5 sm:gap-3">
        <li>{arrow(page - 1, "Previous page", <ChevronLeftIcon className="size-4" strokeWidth={2.4} />)}</li>
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((n) => (
          <li key={n}>
            <Link
              href={blogPageHref(n)}
              prefetch={false}
              aria-label={`Page ${n}`}
              aria-current={n === page ? "page" : undefined}
              onClick={follow(n)}
              className={`${shape} ${focus} ${n === page ? "border-gold bg-gold text-on-gold" : idle}`}
            >
              {n}
            </Link>
          </li>
        ))}
        <li>{arrow(page + 1, "Next page", <ChevronRightIcon className="size-4" strokeWidth={2.4} />)}</li>
      </ul>
    </nav>
  );
}
