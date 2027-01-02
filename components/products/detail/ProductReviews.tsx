import ButtonLink from "@/components/ui/Button";
import { getRating, type Product } from "@/lib/catalog";
import Stars from "./Stars";

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

/** Customer reviews from the product record. Says so plainly when there are none. */
export default function ProductReviews({ product }: { product: Product }) {
  const rating = getRating(product);

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
      <div>
        <h2 className="font-display text-2xl font-semibold text-ink">Customer Reviews</h2>
        {rating && <p className="mt-3 text-5xl font-bold text-navy tabular-nums">{rating.average.toFixed(1)}</p>}
        <div className="mt-3">
          <Stars value={rating?.average ?? 0} className="size-6" />
        </div>
        <p className="mt-1.5 text-base text-ink-soft">
          {rating ? `Based on ${rating.count} ${rating.count === 1 ? "review" : "reviews"}` : "No reviews yet"}
        </p>
      </div>

      <div>
        {rating && (
          <ul className="mb-8 divide-y divide-[#e0d3bc]">
            {product.reviews?.map((review) => (
              <li key={`${review.author}-${review.date}`} className="py-5 first:pt-0">
                <Stars value={review.rating} className="size-4" />
                <span className="sr-only">{review.rating} out of 5 stars</span>
                <p className="mt-2 text-base leading-7 text-ink">{review.text}</p>
                <p className="mt-2 text-sm text-ink-soft">
                  <strong className="text-ink">{review.author}</strong>, <time dateTime={review.date}>{dateFormat.format(new Date(review.date))}</time>
                </p>
              </li>
            ))}
          </ul>
        )}
        <div className="rounded-xl bg-[#fbf7ee] p-6 ring-1 ring-[#e6dac4]">
          <h3 className="text-lg font-bold text-ink">Have you used this product?</h3>
          <p className="mt-1.5 max-w-[60ch] text-base leading-7 text-ink-soft">
            Tell our team how it looks in your space and how it has held up.
          </p>
          <ButtonLink href="/contact#contact-form" variant="outlineDark" className="mt-4">
            Send your feedback
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
