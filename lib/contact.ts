/**
 * Official contact details and social profiles of MQ Modern Decor. This is the
 * only place they are written: the footer, contact page, chat assistant, page
 * metadata and the structured data for search engines all read them from here.
 *
 * The WhatsApp number is separate (NEXT_PUBLIC_WHATSAPP_NUMBER, see lib/support-config.ts).
 */
const address = {
  street: "13653 Kenton Ave",
  city: "Crestwood",
  region: "IL",
  postalCode: "60418",
  country: "USA",
  /** ISO code, for structured data. */
  countryCode: "US",
};

const location = `${address.street}, ${address.city}, ${address.region} ${address.postalCode}, ${address.country}`;
const phone = "+1 331-280-2344";
const email = "mqdecor57@gmail.com";

export const contactDetails = {
  address,
  /** The address on one line, as people read it. */
  location,
  phone,
  phoneHref: `tel:${phone.replace(/[^\d+]/g, "")}`,
  email,
  emailHref: `mailto:${email}`,
  /** Opens the address in Google Maps. */
  mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`,
  /** The same address as a map inside the page. */
  mapEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`,
};

export type SocialPlatform = "facebook" | "snapchat" | "instagram" | "whatsapp";

export type SocialLink = {
  platform: SocialPlatform;
  label: string;
  href: string;
};

/**
 * The official social media accounts, in display order. This is the only place
 * their URLs are written. WhatsApp is not listed: its link comes from
 * NEXT_PUBLIC_WHATSAPP_NUMBER (lib/support-config.ts).
 */
export const socialLinks: SocialLink[] = [
  {
    platform: "facebook",
    label: "Facebook",
    href: "https://www.facebook.com/people/MQ-Decor/61574037786976/?rdid=ELQFOM8HiRfIv2jC&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F19DFf9Cc5x%2F",
  },
  {
    platform: "snapchat",
    label: "Snapchat",
    href: "https://www.snapchat.com/@mqdecor?share_id=mRjEBhNSNLg&locale=ar-JO",
  },
  {
    platform: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/mq_decorations",
  },
];
