"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { useReplayInView } from "./useReplayInView";

type AnimatedCounterProps = {
  /** Display value such as "30+", ">10", "4,000+" or "98%". */
  value: string;
  className?: string;
  duration?: number;
};

const NUMBER_PATTERN = /^(\D*)([\d,]+(?:\.\d+)?)(.*)$/;

/**
 * Counts up to `value` each time it clearly enters the viewport (60% visible),
 * using the shared replay trigger — so it does not restart on small scrolls,
 * only after the counter has fully left the screen.
 * The final value is rendered on the server (SEO, no-JS, reduced motion);
 * the count-up writes straight to the DOM node, so it never re-renders React,
 * and it always settles on the exact `value` string.
 */
export default function AnimatedCounter({
  value,
  className = "",
  duration = 1.6,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useReplayInView(ref, { amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const hasPlayed = useRef(false);

  useEffect(() => {
    const node = ref.current;
    const match = value.match(NUMBER_PATTERN);
    if (!node || reduceMotion || !match) return;

    const [, prefix, numeric, suffix] = match;

    if (!shown) {
      // Off-screen after a play: park at zero so the next entry counts up again.
      if (hasPlayed.current) node.textContent = `${prefix}0${suffix}`;
      return;
    }

    hasPlayed.current = true;
    const target = Number(numeric.replace(/,/g, ""));
    const useGrouping = numeric.includes(",");

    const controls = animate(0, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        const rounded = Math.round(latest);
        node.textContent = `${prefix}${useGrouping ? rounded.toLocaleString("en-US") : rounded}${suffix}`;
      },
      onComplete: () => {
        node.textContent = value;
      },
    });
    return () => {
      controls.stop();
      node.textContent = value; // never leave a half-counted number behind
    };
  }, [shown, reduceMotion, value, duration]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
