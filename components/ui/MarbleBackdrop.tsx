const WIDTH = 1440;
const HEIGHT = 720;

/** Small deterministic generator, so server and client always draw the same stone. */
function createRandom(seed: number) {
  let state = seed * 2654435761;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Point = [x: number, y: number];

/** Main veins cross the slab diagonally; thinner cracks split off them. */
function drawVeins(seed: number) {
  const random = createRandom(seed);
  const veins: string[] = [];
  const cracks: string[] = [];

  const walk = ([startX, startY]: Point, heading: number, length: number, step: number, wander: number) => {
    const points: Point[] = [[startX, startY]];
    let angle = heading;
    let [x, y] = points[0];
    for (let travelled = 0; travelled < length; ) {
      const stride = step * (0.5 + random());
      // Pulled back towards its heading, so the line is jagged but keeps its direction.
      angle += (random() - 0.5) * wander + (heading - angle) * 0.3;
      x += Math.cos(angle) * stride;
      y += Math.sin(angle) * stride;
      travelled += stride;
      points.push([x, y]);
    }
    return points;
  };
  const toPath = (points: Point[]) => `M${points.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join("L")}`;

  for (let i = 0; i < 4; i++) {
    const down = random() > 0.4;
    const start: Point = [WIDTH * (i * 0.3 - 0.12 + random() * 0.12), down ? -20 : HEIGHT + 20];
    const heading = (down ? 1 : -1) * (0.45 + random() * 0.5);
    const main = walk(start, heading, 1300, 14, 1.5);
    veins.push(toPath(main));

    for (const point of main) {
      if (random() < 0.06) {
        const side = random() > 0.5 ? 1 : -1;
        cracks.push(toPath(walk(point, heading + side * (0.5 + random() * 0.6), 90 + random() * 260, 10, 1.7)));
      }
    }
  }
  return { veins: veins.join(""), cracks: cracks.join("") };
}

type MarbleBackdropProps = {
  /** Kept unique per page so each slab can be told apart in the DOM. */
  id: string;
  /** Changes the vein pattern. */
  seed?: number;
  className?: string;
};

/** Black marble with fine gold veins, drawn as plain SVG lines. Decorative only. */
export default function MarbleBackdrop({ id, seed = 7, className = "" }: MarbleBackdropProps) {
  const { veins, cracks } = drawVeins(seed);
  return (
    <div
      id={id}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-espresso bg-[radial-gradient(90%_120%_at_30%_0%,#1a1512_0%,var(--color-espresso)_70%)] ${className}`}
    >
      <svg
        className="absolute inset-0 size-full text-gold"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
      >
        <path d={veins} strokeWidth="7" opacity="0.05" />
        <path d={cracks} strokeWidth="0.7" opacity="0.26" />
        <path d={veins} strokeWidth="1.1" opacity="0.5" />
      </svg>
    </div>
  );
}
