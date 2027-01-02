import type { ReactNode } from "react";
import { StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import { IconDisc } from "@/components/ui/IconFeatures";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { businessHours } from "@/lib/company";
import { contactDetails } from "@/lib/contact";
import { getWhatsAppLabel, getWhatsAppUrl } from "@/lib/support-config";

const linkClass =
  "link-draw rounded-sm transition-colors hover:text-gold-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-dark";

/**
 * Phone, email, location and hours. A detail that is not confirmed yet
 * (`null` in lib/contact.ts or lib/company.ts) is replaced by a working way to ask.
 */
export default function ContactInfo({ className }: { className?: string }) {
  const { location, email, phone } = contactDetails;
  const whatsappUrl = getWhatsAppUrl();

  return (
    <StaggerGroup as="ul" className={className} stagger={0.08}>
      {phone ? (
        <Row icon={<PhoneIcon className="size-5" />} label="Phone">
          <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
            {phone}
          </a>
        </Row>
      ) : (
        whatsappUrl && (
          <Row icon={<WhatsAppIcon className="size-5" />} label="WhatsApp">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {getWhatsAppLabel()}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Row>
        )
      )}

      <Row icon={<MailIcon className="size-5" />} label="Email">
        {email ? (
          <a href={`mailto:${email}`} className={`${linkClass} break-all`}>
            {email}
          </a>
        ) : (
          <a href="#contact-form" className={linkClass}>
            Send us a message
          </a>
        )}
      </Row>

      <Row icon={<MapPinIcon className="size-5" />} label="Location">
        {location}
      </Row>

      {(businessHours || whatsappUrl) && (
        <Row icon={<ClockIcon className="size-5" />} label="Business hours" outlined>
          {businessHours ?? (
            <a
              href={getWhatsAppUrl("Hello MQ Modern Decor, what are your opening hours?") ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              Ask about our opening hours
              <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
            </a>
          )}
        </Row>
      )}
    </StaggerGroup>
  );
}

type RowProps = { icon: ReactNode; label: string; outlined?: boolean; children: ReactNode };

function Row({ icon, label, outlined = false, children }: RowProps) {
  return (
    <StaggerItem as="li" className="flex items-center gap-5 text-lg text-ink">
      {outlined ? (
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-gold text-gold-dark">
          {icon}
        </span>
      ) : (
        <IconDisc className="size-10">{icon}</IconDisc>
      )}
      <p className="min-w-0">
        <span className="sr-only">{label}: </span>
        {children}
      </p>
    </StaggerItem>
  );
}
