import {
  backgroundLayersStyle,
  type BackgroundLayer,
} from "@/lib/background-layers";
import type { ProjectPlaceholderKind } from "@/lib/site-data";

/** Warm ceiling with recessed LED lines, shared by every interior. */
const ceiling: BackgroundLayer[] = [
  // Cove light along the ceiling edge
  { image: "linear-gradient(180deg, transparent 84%, rgba(255,244,222,0.9) 90%, transparent 96%)", size: "100% 26%" },
  // Recessed LED lines converging toward the centre (perspective "V")
  { image: "linear-gradient(to top right, transparent 48.5%, rgba(255,244,222,0.95) 50%, transparent 51.5%)", size: "50% 26%", position: "0 0" },
  { image: "linear-gradient(to top left, transparent 48.5%, rgba(255,244,222,0.95) 50%, transparent 51.5%)", size: "50% 26%", position: "100% 0" },
  { image: "linear-gradient(180deg, #d9c7ad, #c4ab8a)", size: "100% 26%" },
];

/** Polished floor reflecting warm light. */
const floor = (tone = "#d8c4a6"): BackgroundLayer => ({
  image: `linear-gradient(180deg, ${tone}, #efe4d3)`,
  size: "100% 24%",
  position: "0 100%",
});

/**
 * Abstract interior scenes — they suggest each environment without
 * pretending to be photos of real completed projects.
 */
const scenes: Record<ProjectPlaceholderKind, BackgroundLayer[]> = {
  office: [
    ...ceiling,
    // Plant
    { image: "radial-gradient(ellipse at 50% 45%, #5d7a34 0%, #344a1c 55%, transparent 70%)", size: "11% 38%", position: "88% 84%" },
    // Glass partitions with mullions
    { image: "repeating-linear-gradient(90deg, #4a4740 0 2px, transparent 2px 34px)", size: "58% 52%", position: "0 48%" },
    { image: "linear-gradient(180deg, #c9d3c6, #93a58e)", size: "58% 52%", position: "0 48%" },
    floor(),
    // Wood wall
    { image: "linear-gradient(180deg, #8d6a48, #6b4c31)" },
  ],
  retail: [
    ...ceiling,
    // Display counters
    { image: "linear-gradient(180deg, #4a3a2c, #2b2119)", size: "16% 16%", position: "38% 84%" },
    { image: "linear-gradient(180deg, #4a3a2c, #2b2119)", size: "12% 14%", position: "60% 82%" },
    // Shelving (right)
    { image: "repeating-linear-gradient(180deg, #2e2219 0 3px, #e3cfae 3px 15px)", size: "26% 52%", position: "100% 48%" },
    // Shelving (left)
    { image: "repeating-linear-gradient(180deg, #2e2219 0 3px, #d8c09c 3px 13px)", size: "18% 52%", position: "0 48%" },
    floor("#dccaaf"),
    // Back wall
    { image: "linear-gradient(180deg, #e6d6bd, #c9b190)" },
  ],
  hospitality: [
    ...ceiling,
    // Lounge seating
    { image: "linear-gradient(180deg, #8f8a84, #67625d)", size: "34% 14%", position: "72% 86%" },
    { image: "linear-gradient(180deg, #8f8a84, #67625d)", size: "14% 14%", position: "24% 86%" },
    // Rug
    { image: "linear-gradient(180deg, #a2958a, #8a7d72)", size: "40% 8%", position: "50% 97%" },
    // Window band
    { image: "linear-gradient(180deg, #d7ddd0, #a9b79d)", size: "36% 30%", position: "48% 52%" },
    floor("#b9a283"),
    // Dark wood walls
    { image: "repeating-linear-gradient(90deg, #4f3522 0 4px, #634330 4px 9px)" },
  ],
  residential: [
    ...ceiling,
    // Sofa + cushions
    { image: "linear-gradient(180deg, #a9a6a1, #84817c)", size: "46% 15%", position: "70% 86%" },
    { image: "radial-gradient(circle, rgba(255,214,150,0.9), transparent 60%)", size: "10% 22%", position: "96% 62%" },
    // Coffee table
    { image: "linear-gradient(180deg, #e7ddd0, #bfae98)", size: "16% 7%", position: "52% 96%" },
    // Window (left)
    { image: "repeating-linear-gradient(90deg, #5a5550 0 2px, transparent 2px 30%)", size: "24% 48%", position: "6% 50%" },
    { image: "linear-gradient(180deg, #dfe6dc, #a9bba0)", size: "24% 48%", position: "6% 50%" },
    // Wood slat feature wall (right)
    { image: "repeating-linear-gradient(90deg, #6e4a2c 0 3px, #b07d4d 3px 8px)", size: "34% 52%", position: "100% 48%" },
    floor("#d2bc9c"),
    // Light plaster wall
    { image: "linear-gradient(180deg, #ece3d6, #d7c7b1)" },
  ],
};

type ProjectPlaceholderProps = {
  kind: ProjectPlaceholderKind;
};

/** Fills its `relative` parent the same way <Image fill /> will. */
export default function ProjectPlaceholder({ kind }: ProjectPlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={backgroundLayersStyle(scenes[kind])}
    />
  );
}
