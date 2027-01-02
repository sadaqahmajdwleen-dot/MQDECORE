/**
 * Contact details and social profiles, shared by the header, footer, contact
 * page and chat assistant.
 *
 * `null` means "not confirmed yet". Pages then offer a working alternative
 * instead of a dead link. The design mockup shows info@mqdecor.com and
 * +962 6 123 4567; add them here only if they are the company's real details,
 * because they become live mailto: and tel: links.
 */
type ContactDetails = {
  location: string;
  email: string | null;
  phone: string | null;
  /** Google Maps "Embed a map" URL. Until it is set, the contact page shows a map of the city. */
  mapEmbedUrl: string | null;
};

export const contactDetails: ContactDetails = {
  location: "Amman, Jordan",
  email: null,
  phone: null,
  mapEmbedUrl: null,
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
    href: "https://www.instagram.com/mq_decorations?igsh=bWtseHgzNzc0ZTE4",
  },
];
