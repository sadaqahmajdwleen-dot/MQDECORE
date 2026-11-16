"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

type AnimatedCounterProps = {
  /** Display value such as "30+", ">10", "4,000+" or "98%". */
  value: string;
  className?: string;
  duration?: number;
};

const NUMBER_PATTERN = /^(\D*)([\d,]+(?:\.\d+)?)(.*)$/;

/**
 * Counts up to `value` when it enters the viewport.
 * The final value is rendered on the server (SEO, no-JS, reduced motion);
 * the count-up writes straight to the DOM node, so it never re-renders React.
 */
export default function AnimatedCounter({
  value,
  className = "",
  duration = 1.6,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    const match = value.match(NUMBER_PATTERN);
    if (!node || !inView || reduceMotion || !match) return;

    const [, prefix, numeric, suffix] = match;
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
    return () => controls.stop();
  }, [inView, reduceMotion, value, duration]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
