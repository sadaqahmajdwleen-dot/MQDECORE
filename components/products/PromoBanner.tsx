import ArrowButton from "@/components/ui/ArrowButton";
import ImageSlot from "@/components/ui/ImageSlot";

/** Rounded dark banner that closes the Products page. */
export default function PromoBanner() {
  return (
    <section
      aria-labelledby="promo-title"
      className="relative isolate overflow-hidden rounded-2xl bg-espresso md:flex md:min-h-[140px] md:items-center lg:min-h-[150px]"
    >
      <div className="flex flex-wrap items-center gap-x-10 gap-y-5 px-6 py-8 md:w-[62%] md:justify-between md:py-6 lg:px-10">
        <div>
          <h2 id="promo-title" className="font-display text-[1.85rem] leading-tight font-medium text-white lg:text-[2.2rem]">
            Elevate Your Interior <span className="text-gold-light">Design</span>
          </h2>
          <p className="mt-1 text-lg text-gold-light">with Premium MQ Decor Panels</p>
        </div>
        <ArrowButton href="/products/all?category=wall-panels" className="rounded-xl!">
          Browse More
        </ArrowButton>
      </div>
      <div className="relative h-[170px] md:absolute md:inset-y-0 md:right-0 md:-z-10 md:h-auto md:w-[38%] md:[clip-path:polygon(7%_0,100%_0,100%_100%,0_100%)]">
        <ImageSlot name="productsBanner" layout="fill" tone="dark" sizes="(min-width: 768px) 40vw, 100vw" />
      </div>
    </section>
  );
}
