import type { CSSProperties } from "react";

/** One CSS background layer. Without `size`, the layer covers the whole element. */
export type BackgroundLayer = {
  image: string;
  size?: string;
  position?: string;
  /** Defaults to "no-repeat". */
  repeat?: string;
};

/** Combines layers (top → bottom) into a single inline `style` object. */
export function backgroundLayersStyle(layers: BackgroundLayer[]): CSSProperties {
  return {
    backgroundImage: layers.map((l) => l.image).join(", "),
    backgroundSize: layers.map((l) => l.size ?? "100% 100%").join(", "),
    backgroundPosition: layers.map((l) => l.position ?? "0 0").join(", "),
    backgroundRepeat: layers.map((l) => l.repeat ?? "no-repeat").join(", "),
  };
}
