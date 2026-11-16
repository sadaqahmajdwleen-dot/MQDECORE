import { useId } from "react";

/**
 * Simplified outline of the contiguous United States (decorative accuracy only),
 * projected into a 91 × 48 coordinate space.
 */
const US_OUTLINE =
  "M0.5 2.3L3.1 1.2L46.2 1.2L46.2 0.4L46.8 1.6L54.9 3.1L62.3 5.8L63.1 7.4L61.2 8.2L60 11.9L59.5 15.2L58 15.4L57.5 11.9L58 9.2L59.1 7.2L62.5 7.2L64.5 8.4L65.9 12.9L65.1 14.8L67.9 13.7L71.3 13.7L71 12.1L75.5 11.5L75.5 10.5L77.5 9L82.9 9L84.3 7.8L85.3 5.7L86.5 4.3L88.7 4.9L89.9 9L87.1 10.3L84.9 11.7L84.3 13.7L85.3 15.4L82.9 16.2L79 17.6L79 19.7L77.5 21.1L77.2 22.6L76 24.6L76.6 28.1L74.7 29.3L73 30.6L71 32L68.2 34.3L67.6 37.4L68.8 41.5L69.6 44.1L69.1 47.6L67.9 47.2L67 45.4L65.6 42.1L65.4 39.8L64.2 38.4L61.5 38.8L59.7 37.4L58 37.6L54.9 37.8L55.5 40L53.9 40L52.7 39.6L48.4 38.8L46.5 39.8L44.3 41.5L43.1 42.5L42.8 46.2L40.1 45.2L38.3 41.7L36.6 38.6L35 38.6L34.1 40.2L31.8 38.8L28.7 34.7L26 34.7L26 35.7L21.7 35.7L15.8 33.3L12.2 33.3L10.2 30.4L6.8 29.3L4.8 25.3L3.9 23L1.9 19.1L1.2 15L0.8 12.9L1.6 6.6L0.5 2.3Z";

/** Map pin shape, tip at (0, 0), drawn upward. */
const PIN_PATH =
  "M0 0C-0.6-1.6-2.4-3-2.4-4.9A2.4 2.4 0 0 1 2.4-4.9C2.4-3 0.6-1.6 0 0Z";

type DottedUsMapProps = {
  /** Pin tips in the map's 91 × 48 coordinate space. */
  pins?: { x: number; y: number }[];
  className?: string;
};

/**
 * Static, decorative dotted U.S. map: a dot pattern clipped to the country
 * outline, plus optional gold pins. Pure SVG — no map library, no JavaScript.
 */
export default function DottedUsMap({ pins = [], className = "" }: DottedUsMapProps) {
  // Unique ids so several maps on one page don't share <pattern> definitions.
  const patternId = useId();

  return (
    <svg
      viewBox="-1 -6 93 55"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <pattern
          id={patternId}
          width="1.5"
          height="1.5"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="0.75" cy="0.75" r="0.42" className="fill-[#bcae99]" />
        </pattern>
      </defs>

      <path d={US_OUTLINE} fill={`url(#${patternId})`} />

      {pins.map((pin) => (
        <g
          key={`${pin.x}-${pin.y}`}
          transform={`translate(${pin.x} ${pin.y})`}
          className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]"
        >
          <path d={PIN_PATH} className="fill-gold" />
          <circle cx="0" cy="-4.9" r="0.95" className="fill-white" />
        </g>
      ))}
    </svg>
  );
}
