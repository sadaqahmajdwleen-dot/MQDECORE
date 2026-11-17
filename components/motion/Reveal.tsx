"use client";

import { motion, useReducedMotion, type Transition, type Variants } from "motion/react";
import { useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { useReplayInView } from "./useReplayInView";

/** Shared easing: a soft, architectural ease-out. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Resetting to the hidden state happens only once the element is fully
 * off-screen (see useReplayInView), so it is instant — never an exit animation.
 */
const INSTANT: Transition = { duration: 0 };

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

type FadeInProps = BaseProps & {
  delay?: number;
  /** Starting vertical offset in px (20–40 recommended). */
  y?: number;
  duration?: number;
  /** Fraction of the element that must be visible to trigger. */
  amount?: number;
};

/**
 * Fade-up reveal that replays each time the element re-enters the viewport
 * (a.k.a. RevealOnScroll). Uses plain targets rather than named variants so
 * nested StaggerItems never inherit from it by accident.
 */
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
  const ref = useRef<HTMLElement>(null);
  const shown = useReplayInView(ref, { amount });
  const reduceMotion = useReducedMotion();

  return (
    <Component
      ref={ref as Ref<HTMLDivElement>}
      initial={{ opacity: 0, y }}
      animate={
        shown
          ? { opacity: 1, y: 0, transition: reduceMotion ? INSTANT : { duration, delay, ease: EASE_OUT } }
          : { opacity: 0, y, transition: INSTANT }
      }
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
  hidden: { opacity: 0, y: 26, transition: INSTANT },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE_OUT } },
};

/**
 * Reduced motion: no movement or delay. `hidden` must match `itemVariants.hidden`
 * exactly — it is the server-rendered initial style, so a different shape would
 * cause a hydration mismatch for reduced-motion users.
 */
const reducedGroupVariants: Variants = { hidden: {}, show: {} };
const reducedItemVariants: Variants = {
  hidden: { opacity: 0, y: 26, transition: INSTANT },
  show: { opacity: 1, y: 0, transition: INSTANT },
};

type StaggerGroupProps = BaseProps & {
  /** Delay between children, in seconds (0.08–0.15 recommended). */
  stagger?: number;
  delay?: number;
  amount?: number;
};

/** Parent that reveals its `StaggerItem` children one after another, on every re-entry. */
export function StaggerGroup({
  as = "div",
  stagger = 0.1,
  delay = 0,
  amount = 0.15,
  children,
  ...rest
}: StaggerGroupProps) {
  const Component = tags[as] as typeof motion.div;
  const ref = useRef<HTMLElement>(null);
  const shown = useReplayInView(ref, { amount });
  const reduceMotion = useReducedMotion();

  return (
    <Component
      ref={ref as Ref<HTMLDivElement>}
      initial="hidden"
      animate={shown ? "show" : "hidden"}
      variants={reduceMotion ? reducedGroupVariants : groupVariants(stagger, delay)}
      {...rest}
    >
      {children}
    </Component>
  );
}

/** Child of `StaggerGroup`. Inherits the parent's trigger. */
export function StaggerItem({ as = "div", children, ...rest }: BaseProps) {
  const Component = tags[as] as typeof motion.div;
  const reduceMotion = useReducedMotion();
  return (
    <Component variants={reduceMotion ? reducedItemVariants : itemVariants} {...rest}>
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
 * Replays on every re-entry.
 */
export function ImageReveal({ children, className = "", delay = 0 }: ImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useReplayInView(ref, { amount: 0.25 });
  const reduceMotion = useReducedMotion();

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.06 }}
        animate={
          shown
            ? { opacity: 1, scale: 1, transition: reduceMotion ? INSTANT : { duration: 1.1, delay, ease: EASE_OUT } }
            : { opacity: 0, scale: 1.06, transition: INSTANT }
        }
      >
        {children}
      </motion.div>
    </div>
  );
}
