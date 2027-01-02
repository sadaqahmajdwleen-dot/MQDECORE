import type { ComponentType, SVGProps } from "react";
import { FacebookIcon, InstagramIcon, SnapchatIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { socialLinks, type SocialLink, type SocialPlatform } from "@/lib/contact";
import { getWhatsAppUrl } from "@/lib/support-config";

const icons: Record<SocialPlatform, ComponentType<SVGProps<SVGSVGElement>>> = {
  facebook: FacebookIcon,
  snapchat: SnapchatIcon,
  instagram: InstagramIcon,
  whatsapp: WhatsAppIcon,
};

const tones = {
  dark: { base: "size-9 border-gold/45 text-gold-light", link: "hover:border-gold hover:bg-gold hover:text-on-gold" },
  light: { base: "size-11 border-espresso bg-espresso text-gold-light", link: "hover:border-gold hover:bg-gold hover:text-on-gold" },
};

type SocialLinksProps = {
  /** Adds WhatsApp after the official accounts, when a number is configured. */
  withWhatsApp?: boolean;
  tone?: keyof typeof tones;
  className?: string;
};

/** Round icons linking to the official accounts in lib/contact.ts. */
export default function SocialLinks({ withWhatsApp = false, tone = "dark", className = "" }: SocialLinksProps) {
  const { base, link } = tones[tone];
  const shape = `flex items-center justify-center rounded-full border ${base}`;
  const whatsappUrl = withWhatsApp ? getWhatsAppUrl() : null;
  const links: SocialLink[] = whatsappUrl
    ? [...socialLinks, { platform: "whatsapp", label: "WhatsApp", href: whatsappUrl }]
    : socialLinks;

  return (
    <ul aria-label="Social media" className={`flex items-center gap-2 ${className}`}>
      {links.map(({ platform, label, href }) => {
        const Icon = icons[platform];
        return (
          <li key={platform}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} (opens in a new tab)`}
              className={`${shape} ${link} transition duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
            >
              <Icon className="size-4" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
