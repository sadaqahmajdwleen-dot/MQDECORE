import { WhatsAppIcon } from "@/components/ui/Icons";
import { getWhatsAppUrl } from "@/lib/support-config";

const base =
  "fixed z-30 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_22px_-6px_rgba(0,0,0,0.38)] left-[max(12px,env(safe-area-inset-left))] bottom-[max(12px,env(safe-area-inset-bottom))]";

/**
 * Floating WhatsApp button, bottom-left on every page.
 * Configure with NEXT_PUBLIC_WHATSAPP_NUMBER (see lib/support-config.ts).
 */
export default function WhatsAppButton() {
  const href = getWhatsAppUrl();

  if (!href) {
    // Never link to a placeholder number. Show a non-interactive preview in
    // development only, so the layout can be reviewed before the number exists.
    if (process.env.NODE_ENV === "production") return null;
    return (
      <span
        title="WhatsApp number not configured — set NEXT_PUBLIC_WHATSAPP_NUMBER"
        aria-hidden="true"
        className={`${base} cursor-not-allowed opacity-60 ring-2 ring-white/70 ring-offset-0`}
      >
        <WhatsAppIcon className="size-7" />
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with MQ Modern Decor on WhatsApp (opens in a new tab)"
      className={`${base} transition-[transform,box-shadow] duration-300 ease-out hover:scale-[1.07] hover:shadow-[0_14px_30px_-8px_rgba(0,0,0,0.45)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#128C7E] motion-reduce:transition-none motion-reduce:hover:scale-100`}
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
