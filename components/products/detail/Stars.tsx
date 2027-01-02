import { StarIcon } from "@/components/ui/Icons";

const stars = (className: string) => Array.from({ length: 5 }, (_, index) => <StarIcon key={index} className={`shrink-0 ${className}`} />);

/** Five stars filled to `value` (0 to 5). Decorative: show the number as text beside it. */
export default function Stars({ value, className = "size-5" }: { value: number; className?: string }) {
  return (
    <span aria-hidden="true" className="relative inline-flex text-[#d3c4a8]">
      {stars(className)}
      <span className="absolute inset-y-0 left-0 flex overflow-hidden text-gold" style={{ width: `${(value / 5) * 100}%` }}>
        {stars(className)}
      </span>
    </span>
  );
}
