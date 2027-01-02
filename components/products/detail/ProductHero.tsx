import Image from "next/image";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Container from "@/components/ui/Container";

/**
 * Banner above every product: black marble on the left, living room on the
 * right. The page's h1 is the product name, so this title is plain text.
 */
export default function ProductHero({ productName }: { productName: string }) {
  return (
    <div className="relative isolate overflow-hidden bg-espresso">
      <div className="absolute inset-y-0 left-0 -z-20 w-full md:w-[60%]">
        <Image src="/images/site/hero-marble.webp" alt="" fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover object-right-top" />
      </div>
      <div className="absolute inset-y-0 right-0 -z-10 w-full opacity-35 md:w-[52%] md:opacity-100 md:[mask-image:linear-gradient(to_right,transparent,black_14%)]">
        <Image
          src="/images/site/products-hero.webp"
          alt=""
          fill
          preload
          sizes="(min-width: 768px) 52vw, 100vw"
          className="hero-bg-enter object-cover object-[50%_58%]"
        />
      </div>
      {/* Keeps the text clear of the veins and the photo. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-espresso from-10% via-espresso/70 via-35% to-transparent to-60%" />

      <Container className="flex min-h-[210px] flex-col justify-end pt-14 pb-7 lg:pt-12">
        <p className="hero-title-enter font-display text-[2.6rem] leading-[1.05] font-semibold text-[#f8efdc] sm:text-[3.25rem]">Product Details</p>
        <p className="hero-enter mt-1.5 text-lg text-white [--d:100ms]">Quality meets elegance</p>
        <Breadcrumbs
          tone="gold"
          className="mt-3 md:max-w-[56%] [&_ol]:gap-x-2.5! [&_ol]:gap-y-1! [&_ol]:text-sm!"
          items={[{ label: "Home", href: "/" }, { label: "Products", href: "/products" }, { label: productName }]}
        />
      </Container>
    </div>
  );
}
