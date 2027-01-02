import ImageSlot from "@/components/ui/ImageSlot";
import { MapPinIcon } from "@/components/ui/Icons";

type ContactMapProps = {
  location: string;
  /** Google Maps "Embed a map" URL. Without it, a city map that opens Google Maps is shown. */
  embedUrl: string | null;
};

const frameClass = "relative h-[220px] overflow-hidden rounded-[18px] border border-[#ded4c4] bg-slot-light sm:h-[200px]";

/** Wide map band with the company marker. */
export default function ContactMap({ location, embedUrl }: ContactMapProps) {
  if (embedUrl) {
    return (
      <div className={frameClass}>
        <iframe
          title={`Map of ${location}`}
          src={embedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="size-full border-0"
        />
      </div>
    );
  }

  return (
    <div className={frameClass}>
      <ImageSlot name="contactMap" layout="fill" sizes="(min-width: 1320px) 1256px, max(100vw, 690px)" />

      <div className="absolute inset-0 flex items-center justify-center">
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3 rounded-[12px] bg-white py-2.5 pr-6 pl-3.5 shadow-[0_10px_28px_-8px_rgba(33,23,17,0.4)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-8px_rgba(33,23,17,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark motion-reduce:hover:translate-y-0"
        >
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-full bg-gold text-on-gold transition-colors duration-300 group-hover:bg-gold-hover"
          >
            <MapPinIcon className="size-5" />
          </span>
          <span>
            <span className="block text-lg leading-6 font-bold text-ink">MQ Decor</span>
            <span className="block text-sm leading-5 text-ink-soft">{location}</span>
          </span>
          <span className="sr-only">Open in Google Maps (opens in a new tab)</span>
        </a>
      </div>

      {/* Required by the OpenStreetMap licence. */}
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute right-0 bottom-0 rounded-tl-md bg-white/90 px-2 py-1 text-[11px] leading-4 text-ink-soft hover:text-ink hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-dark"
      >
        © OpenStreetMap contributors
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}
