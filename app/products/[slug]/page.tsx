import { Suspense } from "react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FAQ from "@/components/home/FAQ";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import CatalogProductCard from "@/components/products/CatalogProductCard";
import ProductShowcase from "@/components/products/ProductShowcase";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import CtaBanner from "@/components/ui/CtaBanner";
import { ArrowRightIcon, CheckIcon, FileTextIcon, WrenchIcon } from "@/components/ui/Icons";
import Tabs from "@/components/ui/Tabs";
import { getCategory, getProduct, getRelatedProducts, products, type Product } from "@/lib/catalog";
import { getSolution } from "@/lib/solutions-data";
import { quoteLink, type FaqItem } from "@/lib/site-data";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.shortDescription,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { title: product.name, description: product.shortDescription },
  };
}

/** Non-committal product FAQ — no unconfirmed policies or specifications. */
const productFaq = (product: Product): FaqItem[] => [
  {
    question: `How do I get pricing for ${product.name}?`,
    answer:
      "Use “Request a Quote” with your preferred finish and approximate quantity. Our team will reply with pricing and availability for your project.",
    isPlaceholder: false,
  },
  {
    question: "Can I see the finish before ordering?",
    answer: "Please contact our team to ask about sample availability for the finish you are considering.",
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
  const related = getRelatedProducts(product);
  const applications = product.applications.map(getSolution).filter((s) => s !== undefined);

  const tabs = [
    {
      id: "description",
      label: "Description",
      content: (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <h2 className="font-display text-2xl font-semibold text-espresso">Product Description</h2>
            {product.description.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-[15px] leading-7 text-neutral-700">
                {paragraph}
              </p>
            ))}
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
            <div className="rounded-xl bg-white p-6 ring-1 ring-black/5">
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
              <p className="mt-4 text-[11.5px] text-neutral-500">Indicative range — confirm availability when requesting a quote.</p>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "specifications",
      label: "Specifications",
      content: product.specifications?.length ? (
        <dl className="grid max-w-3xl divide-y divide-neutral-200 rounded-xl bg-white ring-1 ring-black/5">
          {product.specifications.map((spec) => (
            <div key={spec.label} className="grid grid-cols-2 gap-4 px-6 py-3.5 text-sm">
              <dt className="font-medium text-espresso">{spec.label}</dt>
              <dd className="text-neutral-700">{spec.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <div className="flex max-w-3xl flex-col gap-5 rounded-xl bg-white p-6 ring-1 ring-black/5 sm:flex-row sm:items-center sm:p-8">
          <FileTextIcon className="size-10 shrink-0 text-gold" />
          <div className="flex-1">
            <h2 className="font-display text-xl font-semibold text-espresso">Specifications on request</h2>
            <p className="mt-1.5 text-sm leading-6 text-neutral-700">
              Dimensions, thickness, fixing system and test documentation for {product.name} are provided
              with your quote, so you always receive the current data for the exact product supplied.
            </p>
          </div>
          <ButtonLink href={`/contact?product=${product.slug}#contact-form`} variant="outlineDark" className="shrink-0">
            Request specifications
          </ButtonLink>
        </div>
      ),
    },
    {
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
    {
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
                  className="group hover-lift block h-full rounded-xl bg-white p-5 ring-1 ring-black/5"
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
  ];

  return (
    <main id="main-content" className="flex-1">
      {/* Dark band behind the fixed navbar */}
      <div className="h-16 bg-espresso lg:h-[76px]" />

      <section aria-labelledby="product-title" className="pt-8 pb-16 lg:pt-10 lg:pb-20">
        <Container>
          <Breadcrumbs
            tone="dark"
            className="mb-8"
            items={[
              { label: "Home", href: "/" },
              { label: "Products", href: "/products" },
              ...(category ? [{ label: category.name, href: `/products?category=${category.slug}` }] : []),
              { label: product.name },
            ]}
          />
          <ProductShowcase product={product} categoryName={category?.name} />
        </Container>
      </section>

      <section aria-label="Product details" className="bg-[#f2ede5] py-14 lg:py-16">
        <Container>
          <FadeIn>
            <Tabs label="Product information" tabs={tabs} />
          </FadeIn>
        </Container>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="pt-16 lg:pt-20">
          <Container>
            <FadeIn>
              <h2 id="related-title" className="font-display text-[1.9rem] leading-tight font-semibold text-espresso">
                You May Also Like
              </h2>
            </FadeIn>
            <StaggerGroup as="ul" className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <StaggerItem as="li" key={item.slug}>
                  <CatalogProductCard product={item} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </Container>
        </section>
      )}

      <CtaBanner
        title="Need a Custom Solution?"
        text="Share your drawings or photos and we'll recommend the right panels for your space."
        cta={{ label: quoteLink.label, href: `/contact?product=${product.slug}#contact-form` }}
      />
    </main>
  );
}
