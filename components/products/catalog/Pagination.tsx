import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";

/** 1 … 4 [5] 6 … 29; `null` marks a gap. */
function pageList(page: number, count: number): (number | null)[] {
  const near = page <= 2 ? [1, 2, 3] : page >= count - 1 ? [count - 2, count - 1, count] : [page - 1, page, page + 1];
  const shown = [...new Set([1, ...near, count])].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  return shown.flatMap((n, i) => {
    const previous = shown[i - 1] ?? 0;
    if (n - previous === 2) return [n - 1, n];
    return n - previous > 2 ? [null, n] : [n];
  });
}

const buttonClass =
  "flex size-11 items-center justify-center rounded-full border text-base font-bold tabular-nums transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark";
const idleClass = "border-[#dcc79c] bg-[#fffdf8] text-ink hover:border-gold hover:bg-[#f6e3c3] disabled:cursor-not-allowed disabled:opacity-40";

type PaginationProps = { page: number; pageCount: number; onChange: (page: number) => void };

export default function Pagination({ page, pageCount, onChange }: PaginationProps) {
  if (pageCount < 2) return null;
  return (
    <nav aria-label="Product pages" className="mt-9">
      <ul className="flex flex-wrap items-center justify-center gap-2 sm:gap-3.5">
        <li>
          <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)} className={`${buttonClass} ${idleClass}`}>
            <ChevronLeftIcon className="size-4" strokeWidth={2.2} />
          </button>
        </li>
        {pageList(page, pageCount).map((n, i) =>
          n === null ? (
            <li key={`gap-${i}`} aria-hidden="true" className="w-4 text-center text-ink-soft">
              …
            </li>
          ) : (
            <li key={n} className={n !== page && n !== 1 && n !== pageCount ? "max-[400px]:hidden" : undefined}>
              <button
                type="button"
                aria-label={`Page ${n}`}
                aria-current={n === page ? "page" : undefined}
                onClick={() => onChange(n)}
                className={`${buttonClass} ${n === page ? "border-gold bg-gold text-on-gold" : idleClass}`}
              >
                {n}
              </button>
            </li>
          ),
        )}
        <li>
          <button type="button" aria-label="Next page" disabled={page === pageCount} onClick={() => onChange(page + 1)} className={`${buttonClass} ${idleClass}`}>
            <ChevronRightIcon className="size-4" strokeWidth={2.2} />
          </button>
        </li>
      </ul>
    </nav>
  );
}
