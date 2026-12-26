import NewsletterForm from "@/components/forms/NewsletterForm";
import { SplitCtaBand } from "@/components/ui/CtaBand";

/** "Stay Updated" sign-up band. Delivery is configured with NEWSLETTER_WEBHOOK_URL. */
export default function NewsletterBanner() {
  return (
    <SplitCtaBand
      id="newsletter-title"
      title="Stay Updated"
      text="Get the latest updates on new products and design trends."
      image="resourcesNewsletter"
    >
      <NewsletterForm variant="banner" />
    </SplitCtaBand>
  );
}
