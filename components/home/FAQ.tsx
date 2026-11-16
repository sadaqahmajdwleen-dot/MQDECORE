import { MinusIcon, PlusIcon } from "@/components/ui/Icons";
import type { FaqItem } from "@/lib/site-data";

type FAQProps = {
  title: string;
  items: FaqItem[];
};

/**
 * Server Component: native <details>/<summary> handle opening and closing
 * in the browser without any React JavaScript.
 */
export default function FAQ({ title, items }: FAQProps) {
  const showPlaceholderNotes = process.env.NODE_ENV !== "production";

  return (
    <div>
      <h2
        id="faq-title"
        className="font-display text-[1.6rem] leading-tight font-semibold text-espresso sm:text-[1.75rem]"
      >
        {title}
      </h2>

      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <details
            key={item.question}
            className="faq-item group rounded-md bg-white shadow-[0_4px_14px_-8px_rgba(33,23,17,0.3)] ring-1 ring-black/[0.05] transition-shadow duration-200 open:shadow-[0_8px_20px_-10px_rgba(33,23,17,0.35)]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md px-5 py-2.5 text-[13px] font-medium text-espresso transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold [&::-webkit-details-marker]:hidden">
              {item.question}
              <PlusIcon aria-hidden="true" className="size-4 shrink-0 group-open:hidden" strokeWidth={2} />
              <MinusIcon aria-hidden="true" className="hidden size-4 shrink-0 text-gold group-open:block" strokeWidth={2} />
            </summary>

            <div className="px-5 pb-3.5 text-[13px] leading-6 text-neutral-600">
              <p>{item.answer}</p>
              {item.isPlaceholder && showPlaceholderNotes && (
                <p className="mt-1 text-[11px] text-neutral-400 italic">
                  Temporary answer — pending business confirmation.
                </p>
              )}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
