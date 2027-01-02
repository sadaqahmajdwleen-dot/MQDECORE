import Link from "next/link";
import { StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { SURFACES } from "@/components/products/catalog/ShopProductCard";
import ProductMedia from "@/components/products/ProductMedia";
import AddToCartButton from "@/components/shop/AddToCartButton";
import FavoriteButton from "@/components/shop/FavoriteButton";
import { getCategory, getRelatedProducts, type Product } from "@/lib/catalog";
import { resolveFinish } from "@/lib/shop/pricing";

/** Sidebar beside the product on wide screens, a row of two below it otherwise. */
export default function RelatedProducts({ product }: { product: Product }) {
  const related = getRelatedProducts(product, 2);
  if (related.length === 0) return null;

  return (
    <aside
      aria-labelledby="related-title"
      // Stays in view beside long descriptions, on screens tall enough to show all of it.
      className="@container h-fit [@media(min-width:1280px)_and_(min-height:900px)]:sticky [@media(min-width:1280px)_and_(min-height:900px)]:top-24 rounded-2xl bg-[#fbf7ee] p-4 shadow-[0_22px_46px_-36px_rgba(59,40,27,0.8)] ring-1 ring-[#e6dac4] sm:p-5"
    >
      <h2 id="related-title" className="text-lg font-bold text-ink">
        You Might Also Like
      </h2>
      <StaggerGroup as="ul" className="mt-4 grid gap-4 @[400px]:grid-cols-2">
        {related.map((item) => (
          <StaggerItem as="li" key={item.slug}>
            <RelatedCard product={item} />
          </StaggerItem>
        ))}
      </StaggerGroup>
    </aside>
  );
}

function RelatedCard({ product }: { product: Product }) {
  const href = `/products/${product.slug}`;
  const size = product.specifications?.find((spec) => spec.label === "Size")?.value;

  return (
    <article className="group hover-lift relative flex h-full flex-col overflow-hidden rounded-xl bg-white ring-1 ring-[#eadfca]">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[7/6] overflow-hidden bg-white">
        <span className="zoom-media absolute inset-0">
          <ProductMedia
            view={product.gallery[0]}
            sizes="(min-width: 1280px) 240px, (min-width: 480px) 50vw, 100vw"
            alt=""
            fit={SURFACES.has(product.category) ? "cover" : "contain"}
          />
        </span>
      </Link>
      <FavoriteButton
        slug={product.slug}
        name={`${product.name}${product.code ? ` (${product.code})` : ""}`}
        className="absolute top-2.5 right-2.5 size-9! active:scale-90"
      />
      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="text-base leading-snug font-bold text-ink">
          <Link
            href={href}
            className="rounded-sm transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-ink-soft">{[getCategory(product.category)?.name, size].filter(Boolean).join(", ")}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-1 gap-y-2 pt-3">
          <p className="text-base leading-tight font-bold text-navy tabular-nums">{product.price?.split("/")[0].trim() ?? "On request"}</p>
          <AddToCartButton
            slug={product.slug}
            name={product.name}
            code={product.code}
            finish={resolveFinish(product)}
            className="h-9 gap-1.5! rounded-lg px-2.5 text-sm whitespace-nowrap"
          />
        </div>
      </div>
    </article>
  );
}
