import type { CSSProperties } from "react";
import type { MaterialPlaceholderKind } from "@/lib/site-data";

/** One CSS background layer. `size`/`position` default to covering the whole area. */
type Layer = { image: string; size?: string; position?: string };

/**
 * CSS-only stand-ins for product photos, each hinting at its material.
 * Layers are listed top → bottom, like CSS `background-image`.
 */
const materials: Record<MaterialPlaceholderKind, Layer[]> = {
  slat: [
    { image: "linear-gradient(180deg, rgba(255,214,150,0.25), transparent 45%, rgba(0,0,0,0.25))" },
    { image: "repeating-linear-gradient(90deg, #2a1a0f 0px, #2a1a0f 5px, #8a5a32 5px, #b47a45 11px, #9a6638 17px, #7a4d2a 20px)" },
  ],
  marble: [
    { image: "linear-gradient(118deg, transparent 38%, rgba(196,150,80,0.55) 39%, transparent 40.5%)" },
    { image: "linear-gradient(62deg, transparent 55%, rgba(160,150,140,0.45) 56%, transparent 57%)" },
    { image: "linear-gradient(140deg, transparent 68%, rgba(196,150,80,0.4) 69%, transparent 70%)" },
    { image: "linear-gradient(35deg, transparent 22%, rgba(170,160,150,0.35) 23%, transparent 24%)" },
    { image: "radial-gradient(circle at 30% 30%, #f7f4ef, #e4ddd3)" },
  ],
  fluted: [
    { image: "linear-gradient(90deg, rgba(0,0,0,0.12), transparent 30%, rgba(255,240,220,0.15) 60%, rgba(0,0,0,0.15))" },
    { image: "repeating-linear-gradient(90deg, #b98d63 0px, #d9b48c 6px, #c79f75 11px, #9f7552 14px)" },
  ],
  stone: [
    // Warm downlight
    { image: "radial-gradient(ellipse at 50% 0%, rgba(255,226,170,0.6), transparent 65%)" },
    // Tiled highlights + shadows read as irregular stacked stone
    { image: "radial-gradient(ellipse 45% 38% at 35% 38%, rgba(255,240,215,0.4), transparent 70%)", size: "46px 26px" },
    { image: "radial-gradient(ellipse 50% 45% at 72% 72%, rgba(50,32,18,0.45), transparent 70%)", size: "46px 26px" },
    { image: "radial-gradient(ellipse 40% 40% at 20% 75%, rgba(50,32,18,0.3), transparent 70%)", size: "31px 19px" },
    { image: "linear-gradient(180deg, #ad9070, #7a6147)" },
  ],
  pvcMarble: [
    { image: "radial-gradient(circle at 80% 35%, rgba(255,236,200,0.75), transparent 35%)" },
    { image: "linear-gradient(105deg, transparent 45%, rgba(196,150,80,0.45) 46%, transparent 47.5%)" },
    { image: "linear-gradient(75deg, transparent 25%, rgba(170,160,150,0.35) 26%, transparent 27%)" },
    { image: "linear-gradient(180deg, #f3eee7, #ddd3c6)" },
  ],
  exterior: [
    // Wall sconce glow
    { image: "radial-gradient(circle at 78% 42%, rgba(255,190,90,0.85), transparent 12%)" },
    // Lit window mullions + warm glazing on the lower facade
    { image: "repeating-linear-gradient(90deg, rgba(20,20,24,0.9) 0px, rgba(20,20,24,0.9) 3px, transparent 3px, transparent 18px)", size: "36% 48%", position: "22% 100%" },
    { image: "linear-gradient(180deg, #f2b866, #c97c32)", size: "36% 48%", position: "22% 100%" },
    // Wood-clad volume on the right
    { image: "repeating-linear-gradient(90deg, #5b3a22 0px, #7a4e2c 4px, #4a2f1b 7px)", size: "38% 100%", position: "100% 0" },
    // Sky + dark facade
    { image: "linear-gradient(180deg, #3d5a8c 0%, #6d86ad 30%, #2a2f38 30%, #1d2026 100%)" },
  ],
  ceiling: [
    // Linear light lines running with the slats
    { image: "repeating-linear-gradient(90deg, transparent 0px, transparent 58px, rgba(255,226,170,0.85) 58px, rgba(255,226,170,0.85) 60px)" },
    // Perspective shading: darker toward the far edge
    { image: "linear-gradient(180deg, rgba(0,0,0,0.35), transparent 55%, rgba(255,230,190,0.18))" },
    { image: "repeating-linear-gradient(90deg, #4a2f1b 0px, #4a2f1b 3px, #9a6a3e 3px, #b8834f 9px, #8a5a32 12px)" },
  ],
};

function toStyle(layers: Layer[]): CSSProperties {
  return {
    backgroundImage: layers.map((l) => l.image).join(", "),
    backgroundSize: layers.map((l) => l.size ?? "100% 100%").join(", "),
    backgroundPosition: layers.map((l) => l.position ?? "0 0").join(", "),
    backgroundRepeat: layers.map((l) => (l.size ? (l.position ? "no-repeat" : "repeat") : "no-repeat")).join(", "),
  };
}

type MaterialPlaceholderProps = {
  kind: MaterialPlaceholderKind;
  className?: string;
};

/**
 * Fills its `relative` parent exactly like a Next.js <Image fill /> would,
 * so swapping in a real photo keeps the same layout.
 */
export default function MaterialPlaceholder({
  kind,
  className = "",
}: MaterialPlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 ${className}`}
      style={toStyle(materials[kind])}
    />
  );
}
