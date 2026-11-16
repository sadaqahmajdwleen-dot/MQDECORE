import { StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import NamedIcon, { type IconName } from "./NamedIcon";

type Feature = { icon: IconName; title: string; text: string };

/** Row of icon features (Why Choose Us, Our Values) with a staggered entrance. */
export default function FeatureGrid({ items }: { items: readonly Feature[] }) {
  return (
    <StaggerGroup
      as="ul"
      stagger={0.12}
      className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4"
    >
      {items.map((item) => (
        <StaggerItem as="li" key={item.title} className="group flex flex-col items-center text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-white text-gold shadow-[0_10px_26px_-14px_rgba(33,23,17,0.45)] ring-1 ring-gold/20 transition-all duration-500 group-hover:-translate-y-1 group-hover:bg-gold group-hover:text-white motion-reduce:group-hover:translate-y-0">
            <NamedIcon name={item.icon} className="size-7" strokeWidth={1.4} />
          </span>
          <h3 className="mt-4 text-[15px] font-semibold text-espresso">{item.title}</h3>
          <p className="mt-1.5 max-w-[240px] text-[13px] leading-6 text-neutral-600">{item.text}</p>
        </StaggerItem>
      ))}
    </StaggerGroup>
  );
}
