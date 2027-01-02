import { Suspense } from "react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FAQ from "@/components/home/FAQ";
import { SURFACES } from "@/components/products/catalog/ShopProductCard";
import ProductHero from "@/components/products/detail/ProductHero";
import ProductReviews from "@/components/products/detail/ProductReviews";
import ProductSpecifications from "@/components/products/detail/ProductSpecifications";
import RelatedProducts from "@/components/products/detail/RelatedProducts";
import ProductShowcase from "@/components/products/ProductShowcase";
import Container from "@/components/ui/Container";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import {
  getCategory,
  getProduct,
  getProductCollection,
  getProductPhoto,
  getRating,
  products,
  type Product,
} from "@/lib/catalog";
import { getSolution } from "@/lib/solutions-data";
import { getFulfillment } from "@/lib/shop/fulfillment";
import { getPriceCents } from "@/lib/shop/pricing";
import { siteUrl, type FaqItem } from "@/lib/site-data";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product not found" };
  const photo = getProductPhoto(product);
  const title = product.code ? `${product.name} (${product.code})` : product.name;
  return {
    title,
    description: product.shortDescription,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description: product.shortDescription,
      ...(photo ? { images: [{ url: photo.src, alt: photo.alt }] } : {}),
    },
  };
}

/** Product structured data for search engines. States only what the page shows: an offer needs a confirmed price. */
function productJsonLd(product: Product, categoryName?: string) {
  const url = new URL(`/products/${product.slug}`, siteUrl).toString();
  const images = product.gallery.flatMap((view) => (view.image ? [new URL(view.image.src, siteUrl).toString()] : []));
  const cents = getPriceCents(product);
  const rating = getRating(product);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    url,
    ...(product.code ? { sku: product.code } : {}),
    ...(categoryName ? { category: categoryName } : {}),
    ...(images.length > 0 ? { image: images } : {}),
    ...(rating
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.average.toFixed(1), reviewCount: rating.count } }
      : {}),
    ...(cents === null ? {} : { offers: { "@type": "Offer", url, price: (cents / 100).toFixed(2), priceCurrency: "USD" } }),
  };
}

const panelHeading = "font-display text-2xl font-semibold text-ink";

function GuideLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="group mt-3 inline-flex items-center gap-2 rounded-sm text-base font-bold text-gold-dark hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark"
    >
      {children}
      <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" strokeWidth={2} />
    </Link>
  );
}

/** Non-committal product FAQ — no unconfirmed policies or specifications. */
const productFaq = (product: Product): FaqItem[] => [
  product.price
    ? {
        question: `How much does ${product.name} cost?`,
        answer: `The price is ${product.price}. Add it to your cart to place an order. You pay nothing online: our team contacts you to confirm availability, ${getFulfillment(product) === "pickup" ? "pickup" : "shipping"} and payment.`,
        isPlaceholder: false,
      }
    : {
        question: `How do I get pricing for ${product.name}?`,
        answer:
          "Use “Request a Quote” or WhatsApp with the item code and approximate quantity. Our team will reply with pricing and availability for your project.",
        isPlaceholder: false,
      },
  {
    question: "Can I see the product before ordering?",
    answer: "Please contact our team to ask about samples or showroom availability for this product.",
    isPlaceholder: true,
  },
  {
    question: "Do you help with installation?",
    answer:
      "Installation options depend on your location and project. Mention it in your quote request and we will advise.",
    isPlaceholder: true,
  },
];

/**
 * `params` is read inside <Suspense> so client navigations between pages of this
 * route can show the skeleton instantly. Slugs from generateStaticParams are
 * still fully prerendered at build time.
 */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="detail" />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}

async function ProductPageContent({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const collection = getProductCollection(product);
  const applications = product.applications.map(getSolution).filter((s) => s !== undefined);
  const isPanel = collection?.slug === "wall-panels";
  const isMarblePanel = ["marble-panels", "pvc-marble-sheets"].includes(product.category);

  const rating = getRating(product);

  const tabs = [
    {
      id: "description",
      label: "Description",
      content: (
        <div className="grid gap-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
            <div>
              <h2 className={panelHeading}>Overview</h2>
              {product.description.length > 0 ? (
                product.description.map((paragraph) => (
                  <p key={paragraph} className="mt-3 max-w-[68ch] text-base leading-7 text-ink">
                    {paragraph}
                  </p>
                ))
              ) : (
                <>
                  {/* Imported products: only what the supplier documents state. */}
                  <dl className="mt-4 grid gap-3 text-base">
                    {(product.specifications ?? [])
                      .filter((spec) => ["Original description", "Original name", "Size"].includes(spec.label))
                      .map((spec) => (
                        <div key={spec.label}>
                          <dt className="text-sm font-bold text-gold-dark">{spec.label}</dt>
                          <dd className="mt-0.5 text-ink">{spec.value}</dd>
                        </div>
                      ))}
                  </dl>
                  <p className="mt-5 max-w-[68ch] text-base leading-7 text-ink-soft">
                    Details are shown as listed in our supplier documents. Contact our team for dimensions, finishes or
                    anything not listed here.
                  </p>
                </>
              )}
            </div>
            {(product.highlights.length > 0 || product.finishes.length > 0) && (
              <div>
                <h2 className={panelHeading}>Design Characteristics</h2>
                <ul className="mt-4 space-y-2.5">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-base text-ink">
                      <CheckIcon className="size-4 shrink-0 text-gold-dark" strokeWidth={2.2} />
                      {item}
                    </li>
                  ))}
                </ul>
                {product.finishes.length > 0 && (
                  <>
                    <h3 className="mt-6 text-base font-bold text-ink">Available Finishes</h3>
                    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2.5">
                      {product.finishes.map((finish) => (
                        <li key={finish.name} className="flex items-center gap-2 text-[15px] text-ink">
                          <span aria-hidden="true" className="size-5 shrink-0 rounded-full ring-1 ring-black/15" style={{ backgroundColor: finish.swatch }} />
                          {finish.name}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-sm text-ink-soft">Indicative range. Please confirm availability with our team.</p>
                  </>
                )}
              </div>
            )}
          </div>

          {applications.length > 0 && (
            <div>
              <h2 className={panelHeading}>Suitable Applications</h2>
              <ul className="mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-2">
                {applications.map((solution) => (
                  <li key={solution.slug}>
                    <h3 className="text-base font-bold text-ink">
                      <Link href={`/solutions/${solution.slug}`} className="link-draw hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark">
                        {solution.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-base leading-7 text-ink-soft">{solution.summary}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isMarblePanel && (
            <div>
              <h2 className={panelHeading}>Durability &amp; Maintenance</h2>
              <p className="mt-3 max-w-[68ch] text-base leading-7 text-ink">
                Wipe with a soft cloth, warm water and a mild, non-abrasive cleaner, then dry to avoid streaks. Keep
                abrasive pads, harsh solvents and strong heat sources away from the surface so it stays glossy.
              </p>
              <GuideLink href="/resources/how-to-maintain-pvc-marble-panels">Read our care guide</GuideLink>
            </div>
          )}

          <FAQ title="Product Questions" items={productFaq(product)} />
        </div>
      ),
    },
    {
      id: "specifications",
      label: "Specifications",
      content: (
        <div className="grid gap-10">
          <ProductSpecifications
            product={product}
            applications={applications.map((solution) => solution.name)}
            // Wall and ceiling panels: buyers look for these, so say when one is not on record.
            expected={isPanel ? ["Size", "Thickness", "Finish"] : []}
          />
          {isPanel && (
            <div>
              <h2 className={panelHeading}>Installation</h2>
              <p className="mt-3 max-w-[68ch] text-base leading-7 text-ink">
                The right installation method depends on the product and the wall or ceiling it is fixed to. Always follow
                the manufacturer&apos;s instructions supplied with your order. For large areas, ceilings, wet areas or
                exterior work, we recommend a professional installer.
              </p>
              <GuideLink href="/resources/wall-panel-installation-guide">Read our installation guide</GuideLink>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "reviews",
      label: `Reviews (${rating?.count ?? 0})`,
      content: <ProductReviews product={product} />,
    },
  ];

  return (
    <main id="main-content" className="flex-1 bg-linen">
      <script
        type="application/ld+json"
        // "<" is escaped so product text can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product, category?.name)).replaceAll("<", "\\u003c") }}
      />
      <ProductHero productName={product.name} />
      <Container className="grid gap-10 pt-8 pb-14 lg:pt-10 lg:pb-16 xl:grid-cols-[minmax(0,1fr)_272px] xl:gap-12">
        <ProductShowcase
          // Starts fresh (photo, finish, quantity, tab) when a related product opens.
          key={product.slug}
          product={product}
          unitCents={getPriceCents(product)}
          rating={rating}
          surface={SURFACES.has(product.category)}
          tabs={tabs}
        />
        <RelatedProducts product={product} />
      </Container>
    </main>
  );
}
