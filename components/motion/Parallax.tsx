"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

type ParallaxProps = {
  children: ReactNode;
  /** Classes for the outer layer (defaults to filling its positioned parent). */
  className?: string;
  /** Total px the content drifts while the section scrolls out of view. */
  distance?: number;
};

/**
 * Subtle background parallax for large hero/banner images.
 * Uses a transform only (GPU-composited) and is disabled for reduced motion.
 * The inner layer overshoots the frame so no gap appears while it moves.
 */
export default function Parallax({
  children,
  className = "absolute inset-0",
  distance = 80,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, distance]);

  return (
    <div ref={ref} aria-hidden="true" className={`overflow-hidden ${className}`}>
      {/*
        `top` is the same on server and client (avoids a hydration mismatch for
        reduced-motion users); reduced motion simply keeps the drift at 0, which
        is exactly the frame everyone sees at the top of the page.
      */}
      <motion.div
        className="absolute inset-x-0 bottom-0"
        style={{ top: -distance, y: reduceMotion ? 0 : y }}
      >
        {children}
      </motion.div>
    </div>
  );
}
