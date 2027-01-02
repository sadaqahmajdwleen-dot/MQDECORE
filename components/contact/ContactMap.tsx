import { contactDetails } from "@/lib/contact";

/** Wide Google map of the company address. */
export default function ContactMap() {
  return (
    <div className="relative h-[220px] overflow-hidden rounded-[18px] border border-[#ded4c4] bg-slot-light sm:h-[260px]">
      <iframe
        title={`Map of ${contactDetails.location}`}
        src={contactDetails.mapEmbedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="size-full border-0"
      />
    </div>
  );
}
