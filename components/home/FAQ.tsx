import type { FaqItem } from "@/lib/site-data";

type FAQProps = {
  /** Rendered as the section's h2 (id="faq-title"). Omit when the parent supplies its own heading. */
  title?: string;
  items: FaqItem[];
};

/**
 * Server Component: native <details>/<summary> give an accessible accordion
 * (keyboard, screen readers, find-in-page) without any React JavaScript.
 * The open/close height animation lives in globals.css (`.faq-item`).
 */
export default function FAQ({ title, items }: FAQProps) {
  const showPlaceholderNotes = process.env.NODE_ENV !== "production";

  return (
    <div>
      {title && (
        <h2
          id="faq-title"
          className="mb-6 font-display text-[1.65rem] leading-tight font-semibold text-espresso sm:text-[1.85rem]"
        >
          {title}
        </h2>
      )}

      <div className="border-t border-espresso/12">
        {items.map((item) => (
          <details key={item.question} className="faq-item group border-b border-espresso/12">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm py-5 text-left text-[15px] leading-snug font-medium text-espresso transition-colors duration-200 hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:text-base [&::-webkit-details-marker]:hidden">
              {item.question}
              {/* Plus that becomes a minus: the vertical bar folds away when open. */}
              <span
                aria-hidden="true"
                className="relative flex size-8 shrink-0 items-center justify-center rounded-full border border-espresso/20 text-espresso transition-colors duration-300 group-open:border-gold group-open:bg-gold group-open:text-white group-hover:border-gold"
              >
                <span className="absolute h-[1.5px] w-3 rounded-full bg-current" />
                <span className="absolute h-3 w-[1.5px] rounded-full bg-current transition-transform duration-300 group-open:scale-y-0 motion-reduce:transition-none" />
              </span>
            </summary>

            <div className="max-w-[62ch] pr-12 pb-6 text-[14.5px] leading-7 text-neutral-600">
              <p>{item.answer}</p>
              {item.isPlaceholder && showPlaceholderNotes && (
                <p className="mt-1 text-[11px] text-neutral-400 italic">
                  Dev only: temporary answer — pending business confirmation.
                </p>
              )}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
