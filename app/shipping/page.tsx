import type { Metadata } from "next";
import Link from "next/link";
import PickupInfo from "@/components/shop/PickupInfo";
import ShopPage from "@/components/shop/ShopPage";
import { productCollections } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shipping & Local Pickup",
  description: "We ship to all 50 U.S. states. Wall & Ceiling Panels are available for local pickup only.",
  alternates: { canonical: "/shipping" },
};

const subheading = "mt-7 text-lg font-bold text-espresso";
const link = "font-bold text-gold-dark underline underline-offset-4 hover:text-espresso";

/**
 * ⚠️ CONTENT NOTICE: describes how the website works. It states no delivery
 * times, refund terms, pickup address or hours, because MQ Modern Decor has not
 * confirmed any. The pickup location appears once lib/shop/pickup.mjs is filled in.
 */
export default function ShippingPage() {
  const shipped = productCollections.filter((collection) => collection.slug !== "wall-panels");
  return (
    <ShopPage title="Shipping & Local Pickup" crumbs={[{ label: "Shipping & Local Pickup" }]}>
      <div className="prose-article max-w-[720px]">
        <h2 id="shipping">Shipping Policy</h2>
        <h3 className={subheading}>Where we ship</h3>
        <p>We ship to addresses in all 50 U.S. states, including Alaska and Hawaii.</p>

        <h3 className={subheading}>What we ship</h3>
        <p>Every product ships, except Wall &amp; Ceiling Panels. The collections we ship are:</p>
        <ul>
          {shipped.map((collection) => (
            <li key={collection.slug}>
              <Link href={`/products/all?category=${collection.slug}`} className={link}>
                {collection.name}
              </Link>
            </li>
          ))}
        </ul>

        <h3 className={subheading}>What shipping costs</h3>
        <p>
          The shipping price depends on your address, the products and the quantity. Checkout shows it once you enter your state and ZIP code.
          If it cannot be calculated online, our team confirms it with you before you pay. Shipping is never charged for pickup items.
        </p>

        <h3 className={subheading}>Processing and delivery</h3>
        <p>
          After you place an order, our team contacts you to confirm availability and the final total. Ask us then about the expected delivery
          date for your address.
        </p>

        <h3 className={subheading}>Tracking</h3>
        <p>
          You can follow your order under{" "}
          <Link href="/account/tracking" className={link}>
            Order Tracking
          </Link>{" "}
          in your account. When the carrier gives us a tracking number, it appears there too.
        </p>

        <h2 id="pickup" className="scroll-mt-32">
          Local Pickup Policy
        </h2>
        <h3 className={subheading}>Pickup-only products</h3>
        <p>
          All products in{" "}
          <Link href="/products/all?category=wall-panels" className={link}>
            Wall &amp; Ceiling Panels
          </Link>{" "}
          are available for local pickup only. They cannot be shipped or delivered, and they have no shipping charge.
        </p>

        <h3 className={subheading}>How pickup works</h3>
        <ol className="mt-4 list-decimal space-y-2 pl-5 leading-7 text-[#4b4540]">
          <li>Add the panels to your cart and check out as usual.</li>
          <li>Our team contacts you to confirm availability and payment.</li>
          <li>We let you know when your items are ready, and your order shows “Ready for Pickup”.</li>
          <li>Collect the items in person and bring your order number.</li>
        </ol>

        <h3 className={subheading}>Where to collect</h3>
        <PickupInfo className="mt-3" />

        <h2>Shipping and pickup in one order</h2>
        <p>
          You can buy both kinds of products in one checkout. Shipped items go to your address, panels wait for your pickup, and your order
          shows the progress of each part separately.
        </p>

        <h2>Questions</h2>
        <p>
          Please{" "}
          <Link href="/contact#contact-form" className={link}>
            contact our team
          </Link>
          .
        </p>
      </div>
    </ShopPage>
  );
}
