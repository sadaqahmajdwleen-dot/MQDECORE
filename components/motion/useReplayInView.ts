"use client";

import { inView, useReducedMotion } from "motion/react";
import { useEffect, useState, type RefObject } from "react";

/**
 * Shared viewport trigger for every scroll reveal on the site.
 *
 * Replays: `true` when the element scrolls into view, back to `false` only after
 * it has left the viewport completely, so the reveal plays again on every
 * return, scrolling down or up.
 *
 * Hysteresis (no flicker at the viewport edge):
 * - ENTER needs `amount` of the element visible, at least `ENTER_INSET` px
 *   above the bottom edge.
 * - RESET needs the element to be fully outside the viewport plus `EXIT_BUFFER`
 *   px. Small scroll movements near the edge therefore never toggle the state,
 *   and the reset always happens off-screen, so it can be instant and unseen.
 *
 * Reduced motion: always `true` and no observers, so content is never left hidden.
 * Each IntersectionObserver is disconnected when the component unmounts.
 */
const ENTER_INSET = 60;
const EXIT_BUFFER = 120;

type Options = {
  /** Fraction of the element (0–1) that must be visible to trigger the reveal. */
  amount?: number;
};

export function useReplayInView<T extends Element>(
  ref: RefObject<T | null>,
  { amount = 0.2 }: Options = {},
): boolean {
  const reduceMotion = useReducedMotion();
  const [inViewState, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || reduceMotion) return;

    // Callbacks must return a function: otherwise `inView` stops observing after the first hit.
    const stopEnter = inView(
      element,
      () => {
        setInView(true);
        return () => {};
      },
      { amount, margin: `0px 0px -${ENTER_INSET}px 0px` },
    );

    // Fires its "leave" handler only once no pixel is within EXIT_BUFFER px of the viewport.
    const stopReset = inView(
      element,
      () => () => setInView(false),
      { amount: 0, margin: `${EXIT_BUFFER}px 0px ${EXIT_BUFFER}px 0px` },
    );

    return () => {
      stopEnter();
      stopReset();
    };
  }, [ref, amount, reduceMotion]);

  return reduceMotion ? true : inViewState;
}
