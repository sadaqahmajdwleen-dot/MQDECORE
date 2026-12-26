import type { ComponentType, SVGProps } from "react";
import AnimatedCounter from "@/components/motion/AnimatedCounter";
import MarbleBackdrop from "@/components/ui/MarbleBackdrop";
import { IconDisc } from "@/components/ui/IconFeatures";

export type Stat = {
  value: string;
  label: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
};

/** White card with icons (homepage). */
export function LightStatBar({ stats, label }: { stats: Stat[]; label: string }) {
  return (
    <ul
      aria-label={label}
      className="grid grid-cols-2 gap-y-8 rounded-[10px] bg-[#fdfbf7] px-4 py-8 shadow-[0_24px_50px_-28px_rgba(33,25,20,0.55)] md:grid-cols-5 lg:py-9"
    >
      {stats.map(({ value, label: name, icon: Icon }) => (
        <li
          key={name}
          className="flex flex-col items-center px-2 text-center last:col-span-2 md:border-l md:border-gold/30 md:first:border-l-0 md:last:col-span-1"
        >
          {Icon && (
            <IconDisc className="size-10">
              <Icon className="size-5" strokeWidth={1.6} />
            </IconDisc>
          )}
          <p className="mt-3 text-[1.6rem] leading-none font-bold text-ink tabular-nums lg:text-[1.75rem]">
            <AnimatedCounter value={value} />
          </p>
          <p className="mt-2 text-[15px] text-ink-soft">{name}</p>
        </li>
      ))}
    </ul>
  );
}

/** Black marble panel with gold numerals (Projects). */
export function DarkStatBar({ stats, label }: { stats: Stat[]; label: string }) {
  return (
    <div className="relative isolate overflow-hidden rounded-[10px] bg-espresso">
      <MarbleBackdrop id="stat-marble" seed={17} className="-z-10" />
      <ul aria-label={label} className="grid gap-y-9 px-5 py-11 sm:grid-cols-3 lg:py-14">
        {stats.map(({ value, label: name }) => (
          <li key={name} className="text-center">
            <p className="font-display text-[2.8rem] leading-none font-medium text-gold-light lg:text-[3.4rem]">
              <AnimatedCounter value={value} />
            </p>
            <p className="mt-2.5 text-base text-white/85">{name}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
