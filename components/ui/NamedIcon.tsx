import type { ComponentType, SVGProps } from "react";
import {
  GemIcon,
  LayersIcon,
  LeafIcon,
  LightbulbIcon,
  MapPinIcon,
  QualityIcon,
  SmileIcon,
  SparklesIcon,
  SupportIcon,
  TrophyIcon,
  UsersIcon,
} from "./Icons";

const icons = {
  gem: GemIcon,
  sparkles: SparklesIcon,
  shield: QualityIcon,
  support: SupportIcon,
  trophy: TrophyIcon,
  layers: LayersIcon,
  mapPin: MapPinIcon,
  smile: SmileIcon,
  lightbulb: LightbulbIcon,
  users: UsersIcon,
  leaf: LeafIcon,
} satisfies Record<string, ComponentType<SVGProps<SVGSVGElement>>>;

export type IconName = keyof typeof icons;

/** Renders a line icon by name, so content files can reference icons as data. */
export default function NamedIcon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  const Icon = icons[name];
  return <Icon {...props} />;
}
