import ArrowButton from "@/components/ui/ArrowButton";
import ImageSlot from "@/components/ui/ImageSlot";

/** Small dark contact card under the filters. */
export default function NeedHelpCard({ className = "" }: { className?: string }) {
  return (
    <div className={`relative isolate overflow-hidden rounded-xl bg-espresso px-5 py-6 ${className}`}>
      <div className="absolute inset-y-0 right-0 -z-10 w-[62%] [mask-image:linear-gradient(to_right,transparent,black_75%)]">
        <ImageSlot name="productsHelp" layout="fill" tone="dark" sizes="180px" />
      </div>
      <h2 className="font-display text-[1.5rem] leading-tight font-medium text-white">Need Help?</h2>
      <p className="mt-1.5 max-w-[165px] text-[15px] leading-6 text-white/90">Our team is here to assist you.</p>
      <ArrowButton href="/contact" size="sm" className="mt-4 rounded-lg!">
        Contact Us
      </ArrowButton>
    </div>
  );
}
