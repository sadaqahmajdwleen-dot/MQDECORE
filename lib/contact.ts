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
  /** Google Maps "Embed a map" URL. The contact page shows no map until it is set. */
  mapEmbedUrl: string | null;
};

export const contactDetails: ContactDetails = {
  location: "Amman, Jordan",
  email: null,
  phone: null,
  mapEmbedUrl: null,
};

export type SocialPlatform = "whatsapp" | "instagram" | "facebook" | "pinterest" | "linkedin";

export type SocialLink = {
  platform: SocialPlatform;
  label: string;
  /** Profile URL. Until it is set, the icon is dimmed and is not a link. */
  href?: string;
};

/** WhatsApp takes its link from NEXT_PUBLIC_WHATSAPP_NUMBER (lib/support-config.ts). */
export const socialLinks: SocialLink[] = [
  { platform: "whatsapp", label: "WhatsApp" },
  { platform: "instagram", label: "Instagram" },
  { platform: "facebook", label: "Facebook" },
  { platform: "pinterest", label: "Pinterest" },
  { platform: "linkedin", label: "LinkedIn" },
];
