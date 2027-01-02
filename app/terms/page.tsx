import type { Metadata } from "next";
import Link from "next/link";
import ShopPage from "@/components/shop/ShopPage";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "How accounts, orders, prices and customer information work at MQ Modern Decor.",
  alternates: { canonical: "/terms" },
};

/**
 * ⚠️ CONTENT NOTICE: this text only describes how the website works. It makes no
 * promises about returns, warranties, delivery times or governing law, because
 * MQ Modern Decor has not confirmed any. Have it reviewed before launch.
 */
export default function TermsPage() {
  return (
    <ShopPage title="Terms & Conditions" crumbs={[{ label: "Terms & Conditions" }]}>
      <div className="prose-article max-w-[720px]">
        <p>These terms describe how the MQ Modern Decor website, customer accounts and orders work.</p>

        <h2>Your account</h2>
        <p>
          You can browse the whole website without an account. You need one to place an order. Please give correct contact details, keep
          your password to yourself, and tell us if you think someone else has used your account.
        </p>

        <h2>Orders</h2>
        <p>
          Placing an order on the website is a request to buy. No payment is taken online. Our team contacts you to confirm availability,
          shipping or pickup, and payment, and the order becomes final once both sides have agreed on them.
        </p>

        <h2>Prices</h2>
        <p>
          Prices are shown in US dollars. Some products are marked “Price on request”. You receive their price from our team before
          anything is final. Shipping is not included in the prices shown.
        </p>

        <h2>Shipping and local pickup</h2>
        <p>
          We ship to all 50 U.S. states. Wall &amp; Ceiling Panels are available for local pickup only and cannot be shipped. See{" "}
          <Link href="/shipping" className="font-bold text-gold-dark underline underline-offset-4 hover:text-espresso">
            Shipping &amp; Local Pickup
          </Link>
          .
        </p>

        <h2>Products and photos</h2>
        <p>
          Colors and textures can look different on a screen. Finish previews are indicative. If an exact shade or size matters for your
          project, please ask us before you confirm the order.
        </p>

        <h2 id="privacy">Your information</h2>
        <p>
          We store the details you give us: your name, email, phone number, addresses, favorites, cart and orders. We use them to run your
          account and handle your orders. Passwords are stored in a protected form that nobody can read, including us.
        </p>
        <p>
          One cookie keeps you logged in. Before you log in, your cart and favorites are saved only in your own browser. To see, correct or
          delete your information, use your account pages or write to us.
        </p>

        <h2>Questions</h2>
        <p>
          Please{" "}
          <Link href="/contact#contact-form" className="font-bold text-gold-dark underline underline-offset-4 hover:text-espresso">
            contact our team
          </Link>
          .
        </p>
      </div>
    </ShopPage>
  );
}
