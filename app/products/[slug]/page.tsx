import { Suspense } from "react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FAQ from "@/components/home/FAQ";
import { FadeIn } from "@/components/motion/Reveal";
import ProductSpecifications from "@/components/products/detail/ProductSpecifications";
import RelatedProducts from "@/components/products/detail/RelatedProducts";
import ProductShowcase from "@/components/products/ProductShowcase";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Container from "@/components/ui/Container";
import ArrowButton from "@/components/ui/ArrowButton";
import { SplitCtaBand } from "@/components/ui/CtaBand";
import { ArrowRightIcon, CheckIcon, WrenchIcon } from "@/components/ui/Icons";
import Tabs from "@/components/ui/Tabs";
import {
  getCategory,
  getProduct,
  getProductCollection,
  getProductPhoto,
  products,
  type Product,
} from "@/lib/catalog";
import { getSolution } from "@/lib/solutions-data";
import { getPriceCents } from "@/lib/shop/pricing";
import { quoteLink, siteUrl, type FaqItem } from "@/lib/site-data";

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
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    url,
    ...(product.code ? { sku: product.code } : {}),
    ...(categoryName ? { category: categoryName } : {}),
    ...(images.length > 0 ? { image: images } : {}),
    ...(cents === null ? {} : { offers: { "@type": "Offer", url, price: (cents / 100).toFixed(2), priceCurrency: "USD" } }),
  };
}

/** Non-committal product FAQ — no unconfirmed policies or specifications. */
const productFaq = (product: Product): FaqItem[] => [
  product.price
    ? {
        question: `How much does ${product.name} cost?`,
        answer: `The price is ${product.price}. Add it to your cart to place an order. You pay nothing online: our team contacts you to confirm availability, delivery and payment.`,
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

  const tabs = [
    {
      id: "description",
      label: "Description",
      content: (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <h2 className="font-display text-2xl font-semibold text-espresso">Product Description</h2>
            {product.description.length > 0 ? (
              product.description.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-[15px] leading-7 text-neutral-700">
                  {paragraph}
                </p>
              ))
            ) : (
              <>
                {/* Imported products: only what the supplier documents state. */}
                <dl className="mt-4 grid gap-3 text-[15px]">
                  {(product.specifications ?? [])
                    .filter((spec) => ["Original description", "Original name", "Size"].includes(spec.label))
                    .map((spec) => (
                      <div key={spec.label}>
                        <dt className="text-[11px] font-semibold tracking-[0.18em] text-gold-dark uppercase">{spec.label}</dt>
                        <dd className="mt-1 text-neutral-800">{spec.value}</dd>
                      </div>
                    ))}
                </dl>
                <p className="mt-5 text-sm leading-6 text-neutral-600">
                  Details are shown as listed in our supplier documents. Contact our team for dimensions,
                  finishes or anything not listed here.
                </p>
              </>
            )}
            <ul className="mt-5 space-y-2">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-espresso">
                  <CheckIcon className="size-4 text-gold" strokeWidth={2.2} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          {product.finishes.length > 0 && (
            <div className="rounded-lg bg-white p-6 ring-1 ring-black/5">
              <h3 className="text-sm font-semibold text-espresso">Available Finishes</h3>
              <ul className="mt-4 grid grid-cols-2 gap-3">
                {product.finishes.map((finish) => (
                  <li key={finish.name} className="flex items-center gap-2.5 text-[13px] text-neutral-700">
                    <span
                      aria-hidden="true"
                      className="size-7 shrink-0 rounded-md ring-1 ring-black/10"
                      style={{ backgroundColor: finish.swatch }}
                    />
                    {finish.name}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[11.5px] text-ink-soft">Indicative range — confirm availability when requesting a quote.</p>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "specifications",
      label: "Specifications",
      content: <ProductSpecifications product={product} />,
    },
    isPanel && {
      id: "installation",
      label: "Installation",
      content: (
        <div className="flex max-w-3xl flex-col gap-5 sm:flex-row">
          <WrenchIcon className="size-10 shrink-0 text-gold" />
          <div>
            <h2 className="font-display text-xl font-semibold text-espresso">Installation guidance</h2>
            <p className="mt-1.5 text-sm leading-6 text-neutral-700">
              The right installation method depends on the product and the wall or ceiling it is fixed to.
              Always follow the manufacturer&apos;s instructions supplied with your order. For large areas,
              ceilings, wet areas or exterior work, we recommend a professional installer.
            </p>
            <Link
              href="/resources/wall-panel-installation-guide"
              className="group mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold-dark hover:text-gold"
            >
              Read our installation guide
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" strokeWidth={2} />
            </Link>
          </div>
        </div>
      ),
    },
    applications.length > 0 && {
      id: "applications",
      label: "Applications",
      content: (
        <div>
          <h2 className="font-display text-xl font-semibold text-espresso">Where it&apos;s commonly used</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {applications.map((solution) => (
              <li key={solution.slug}>
                <Link
                  href={`/solutions/${solution.slug}`}
                  className="group hover-lift block h-full rounded-lg bg-white p-5 ring-1 ring-black/5"
                >
                  <h3 className="text-sm font-semibold text-espresso group-hover:text-gold-dark">{solution.name}</h3>
                  <p className="mt-1.5 text-[13px] leading-6 text-neutral-600">{solution.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    {
      id: "faq",
      label: "FAQ",
      content: (
        <div className="max-w-3xl">
          <FAQ title="Product Questions" items={productFaq(product)} />
        </div>
      ),
    },
  ].filter((tab) => tab !== false);

  return (
    <main id="main-content" className="flex-1 bg-linen">
      <script
        type="application/ld+json"
        // "<" is escaped so product text can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product, category?.name)).replaceAll("<", "\\u003c") }}
      />
      {/* Dark strip behind the overhanging header logo */}
      <div className="h-6 bg-onyx lg:h-8" />

      <section aria-labelledby="product-title" className="bg-linen pt-8 pb-16 lg:pt-10 lg:pb-20">
        <Container>
          <Breadcrumbs
            tone="dark"
            className="mb-8"
            items={[
              { label: "Home", href: "/" },
              { label: "Products", href: "/products" },
              ...(collection ? [{ label: collection.name, href: `/products/all?category=${collection.slug}` }] : []),
              { label: product.name },
            ]}
          />
          <ProductShowcase product={product} categoryName={category?.name} collectionName={collection?.name} />
        </Container>
      </section>

      <section aria-label="Product details" className="border-y border-[#e2d9c8] bg-[#efe9de] py-14 lg:py-16">
        <Container>
          <FadeIn>
            <Tabs label="Product information" tabs={tabs} />
          </FadeIn>
        </Container>
      </section>

      <RelatedProducts product={product} collectionSlug={collection?.slug} />

      <SplitCtaBand
        id="cta-title"
        image="aboutCta"
        title="Need a Custom Solution?"
        text="Share your drawings or photos and we'll recommend the right products for your space."
      >
        <ArrowButton href={`/contact?product=${product.slug}#contact-form`}>{quoteLink.label}</ArrowButton>
      </SplitCtaBand>
    </main>
  );
}
