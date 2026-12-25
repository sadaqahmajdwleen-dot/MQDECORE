import type { ComponentType, SVGProps } from "react";
import AnimatedCounter from "@/components/motion/AnimatedCounter";
import { StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import DevNote from "@/components/ui/DevNote";
import {
  BoxIcon,
  CalendarIcon,
  LayersIcon,
  MapPinIcon,
  UsersIcon,
} from "@/components/ui/Icons";
import {
  statistics,
  type Statistic,
  type StatisticIcon,
} from "@/lib/site-data";

const icons: Record<StatisticIcon, ComponentType<SVGProps<SVGSVGElement>>> = {
  calendar: CalendarIcon,
  layers: LayersIcon,
  mapPin: MapPinIcon,
  users: UsersIcon,
  box: BoxIcon,
};

type StatisticsProps = {
  items?: Statistic[];
};

/**
 * White statistics card that overlaps the bottom of the Hero.
 * The negative top margin pulls it up into the Hero's bottom padding.
 */
export default function Statistics({ items = statistics.items }: StatisticsProps) {
  // Unverified numbers must never ship to the public site.
  if (!statistics.verified && process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <section aria-label="Company highlights" className="relative z-10">
      <Container>
        <StaggerGroup as="ul" stagger={0.09} className="-mt-[76px] grid grid-cols-2 gap-x-4 gap-y-7 rounded-lg bg-white px-4 py-7 shadow-[0_12px_40px_-12px_rgba(33,23,17,0.22)] ring-1 ring-black/[0.04] md:grid-cols-5 md:gap-0 md:px-2 md:py-6 lg:-mt-[84px]">
          {items.map((item, index) => {
            const Icon = icons[item.icon];
            return (
              <StaggerItem
                as="li"
                key={item.label}
                className={`relative flex flex-col items-center text-center ${
                  index === items.length - 1 ? "col-span-2 md:col-span-1" : ""
                }`}
              >
                {/* Thin vertical separator between columns (tablet and up) */}
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 left-0 hidden h-14 w-px -translate-y-1/2 bg-neutral-200 md:block"
                  />
                )}
                <Icon className="size-7 text-gold lg:size-8" strokeWidth={1.6} />
                <p className="mt-2 text-2xl leading-none font-semibold tracking-tight text-espresso tabular-nums lg:text-[1.7rem]">
                  <AnimatedCounter value={item.value} />
                </p>
                <p className="mt-2 text-xs text-neutral-700 lg:text-[13px]">
                  {item.label}
                </p>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
        {!statistics.verified && (
          <DevNote className="mt-3 justify-center">
            Unverified figures from the design mockup — hidden in production until confirmed (lib/site-data.ts).
          </DevNote>
        )}
      </Container>
    </section>
  );
}
