"use client";

import { motion, type Variants } from "motion/react";
import type { CSSProperties, ReactNode } from "react";

/** Shared easing: a soft, architectural ease-out. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const tags = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  header: motion.header,
  aside: motion.aside,
  nav: motion.nav,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  p: motion.p,
  figure: motion.figure,
  form: motion.form,
};

type Tag = keyof typeof tags;

type BaseProps = {
  children?: ReactNode;
  as?: Tag;
  className?: string;
  style?: CSSProperties;
  id?: string;
  role?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

/** Viewport settings: reveal once, slightly before the element is fully in view. */
const viewport = (amount: number) => ({
  once: true,
  amount,
  margin: "0px 0px -60px 0px",
});

type FadeInProps = BaseProps & {
  delay?: number;
  /** Starting vertical offset in px (20–40 recommended). */
  y?: number;
  duration?: number;
  /** Fraction of the element that must be visible to trigger. */
  amount?: number;
};

/** Fade-up reveal when the element scrolls into view (a.k.a. RevealOnScroll). */
export function FadeIn({
  as = "div",
  delay = 0,
  y = 28,
  duration = 0.8,
  amount = 0.2,
  children,
  ...rest
}: FadeInProps) {
  const Component = tags[as] as typeof motion.div;
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport(amount)}
      transition={{ duration, delay, ease: EASE_OUT }}
      {...rest}
    >
      {children}
    </Component>
  );
}

const groupVariants = (stagger: number, delay: number): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE_OUT } },
};

type StaggerGroupProps = BaseProps & {
  /** Delay between children, in seconds (0.08–0.15 recommended). */
  stagger?: number;
  delay?: number;
  amount?: number;
};

/** Parent that reveals its `StaggerItem` children one after another. */
export function StaggerGroup({
  as = "div",
  stagger = 0.1,
  delay = 0,
  amount = 0.15,
  children,
  ...rest
}: StaggerGroupProps) {
  const Component = tags[as] as typeof motion.div;
  return (
    <Component
      initial="hidden"
      whileInView="show"
      viewport={viewport(amount)}
      variants={groupVariants(stagger, delay)}
      {...rest}
    >
      {children}
    </Component>
  );
}

/** Child of `StaggerGroup`. Inherits the parent's trigger. */
export function StaggerItem({ as = "div", children, ...rest }: BaseProps) {
  const Component = tags[as] as typeof motion.div;
  return (
    <Component variants={itemVariants} {...rest}>
      {children}
    </Component>
  );
}

type ImageRevealProps = {
  children: ReactNode;
  /** Classes for the clipping frame (size, radius, aspect ratio, `relative`…). */
  className?: string;
  delay?: number;
};

/**
 * Image reveal: the media fades in while settling from a subtle zoom.
 * Wrap an <Image fill /> or a CSS placeholder; the frame clips the zoom.
 */
export function ImageReveal({ children, className = "", delay = 0 }: ImageRevealProps) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.06 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={viewport(0.25)}
        transition={{ duration: 1.1, delay, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    </div>
  );
}
