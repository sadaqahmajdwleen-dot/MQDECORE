import type { ComponentType, SVGProps } from "react";
import { FacebookIcon, InstagramIcon, LinkedInIcon, PinterestIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { socialLinks, type SocialPlatform } from "@/lib/contact";
import { getWhatsAppUrl } from "@/lib/support-config";

const icons: Record<SocialPlatform, ComponentType<SVGProps<SVGSVGElement>>> = {
  whatsapp: WhatsAppIcon,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  pinterest: PinterestIcon,
  linkedin: LinkedInIcon,
};

const tones = {
  dark: { base: "border-gold/45 text-gold-light", link: "hover:border-gold hover:bg-gold hover:text-on-gold" },
  light: { base: "border-espresso bg-espresso text-gold-light", link: "hover:border-gold hover:bg-gold hover:text-on-gold" },
};

type SocialLinksProps = {
  platforms: SocialPlatform[];
  tone?: keyof typeof tones;
  className?: string;
};

/** Round social icons. A platform without a profile URL is dimmed and is not a link. */
export default function SocialLinks({ platforms, tone = "dark", className = "" }: SocialLinksProps) {
  const { base, link } = tones[tone];
  const shape = `flex size-9 items-center justify-center rounded-full border ${base}`;

  return (
    <ul aria-label="Social media" className={`flex items-center gap-2 ${className}`}>
      {platforms.map((platform) => {
        const social = socialLinks.find((item) => item.platform === platform);
        const label = social?.label ?? platform;
        const href = platform === "whatsapp" ? getWhatsAppUrl() : social?.href;
        const Icon = icons[platform];

        return (
          <li key={platform}>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} (opens in a new tab)`}
                className={`${shape} ${link} transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold`}
              >
                <Icon className="size-4" />
              </a>
            ) : (
              <span role="img" aria-label={`${label}, coming soon`} title={`${label}: coming soon`} className={`${shape} opacity-50`}>
                <Icon className="size-4" />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
