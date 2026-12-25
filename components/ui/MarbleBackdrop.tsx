/** Alpha lookup tables: everything transparent except one narrow band. */
const band = (steps: number, at: number, peak: number) =>
  Array.from({ length: steps }, (_, i) => (i === at ? peak : Math.abs(i - at) === 1 ? peak * 0.25 : 0)).join(" ");
const VEIN_BAND = band(64, 31, 1);
const HAIRLINE_BAND = band(96, 52, 1);

type MarbleBackdropProps = {
  /** Unique per page — used for the SVG filter ids. */
  id: string;
  /** Noise seed: changes the vein pattern. */
  seed?: number;
  className?: string;
};

/**
 * Dark marble surface drawn in SVG: fractal noise is thresholded into thin
 * contour lines (the “veins”), tinted antique gold over an onyx gradient.
 * Decorative only — no image request, scales to any size.
 */
export default function MarbleBackdrop({ id, seed = 7, className = "" }: MarbleBackdropProps) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_10%,#24201c_0%,#151311_45%,#0d0c0b_100%)]" />
      <svg className="absolute inset-0 size-full" preserveAspectRatio="none">
        <defs>
          {/* A single narrow alpha band of the noise field = thin contour “veins”. */}
          <filter id={`${id}-veins`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0022 0.0055" numOctaves="6" seed={seed} />
            <feColorMatrix type="luminanceToAlpha" />
            <feComponentTransfer>
              <feFuncA type="table" tableValues={VEIN_BAND} />
            </feComponentTransfer>
            <feGaussianBlur stdDeviation="0.7" result="veins" />
            <feFlood floodColor="#c69a50" result="gold" />
            <feComposite in="gold" in2="veins" operator="in" />
          </filter>
          <filter id={`${id}-hairline`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves="5" seed={seed + 5} />
            <feColorMatrix type="luminanceToAlpha" />
            <feComponentTransfer>
              <feFuncA type="table" tableValues={HAIRLINE_BAND} />
            </feComponentTransfer>
            <feGaussianBlur stdDeviation="0.25" result="hair" />
            <feFlood floodColor="#e5c58b" result="champagne" />
            <feComposite in="champagne" in2="hair" operator="in" />
          </filter>
          <filter id={`${id}-cloud`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.0016 0.004" numOctaves="3" seed={seed + 11} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.9  0 0 0 0 0.85  0 0 0 0 0.78  0 0 0 0.08 0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${id}-cloud)`} />
        <rect width="100%" height="100%" filter={`url(#${id}-veins)`} opacity="0.4" />
        <rect width="100%" height="100%" filter={`url(#${id}-hairline)`} opacity="0.18" />
      </svg>
      {/* Warm architectural light falling from the top right */}
      <div className="absolute -top-1/3 right-[-10%] size-[70vmax] rounded-full bg-[radial-gradient(closest-side,rgba(229,197,139,0.16),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-onyx-deep/80 to-transparent" />
    </div>
  );
}
