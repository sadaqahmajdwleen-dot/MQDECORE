import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import {
  BedIcon,
  BuildingIcon,
  FactoryIcon,
  HouseIcon,
  LandmarkIcon,
} from "@/components/ui/Icons";
import type { Solution, SolutionIcon } from "@/lib/site-data";

export const solutionIcons: Record<SolutionIcon, ComponentType<SVGProps<SVGSVGElement>>> = {
  house: HouseIcon,
  building: BuildingIcon,
  factory: FactoryIcon,
  bed: BedIcon,
  landmark: LandmarkIcon,
};

type SolutionCardProps = {
  solution: Solution;
  className?: string;
};

/** Compact white card: gold outline icon above the solution name. */
export default function SolutionCard({ solution, className = "" }: SolutionCardProps) {
  const Icon = solutionIcons[solution.icon];

  return (
    <Link
      href={solution.href}
      className={`group flex h-full flex-col items-center justify-center gap-2.5 rounded-lg bg-white px-2 py-4 text-center shadow-[0_6px_20px_-10px_rgba(33,23,17,0.3)] ring-1 ring-black/[0.04] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_28px_-12px_rgba(33,23,17,0.4)] hover:ring-gold/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:py-5 ${className}`}
    >
      <Icon
        className="size-8 text-gold transition-colors lg:size-9 duration-300 group-hover:text-gold-dark"
        strokeWidth={1.5}
      />
      <span className="text-xs font-semibold text-espresso lg:text-[13px]">
        {solution.name}
      </span>
    </Link>
  );
}
