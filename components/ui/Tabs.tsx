"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { EASE_OUT } from "@/components/motion/Reveal";

export type TabItem = { id: string; label: string; content: ReactNode };

type TabsProps = {
  tabs: TabItem[];
  label: string;
  /** Index of the open tab. */
  active: number;
  onActiveChange: (index: number) => void;
};

/**
 * Accessible tabs (WAI-ARIA pattern): arrow keys / Home / End move between
 * tabs, and panel content fades in. Panel content can be Server Components.
 */
export default function Tabs({ tabs, label, active, onActiveChange }: TabsProps) {
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const focusTab = (index: number) => {
    const next = (index + tabs.length) % tabs.length;
    onActiveChange(next);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, () => void> = {
      ArrowRight: () => focusTab(active + 1),
      ArrowLeft: () => focusTab(active - 1),
      Home: () => focusTab(0),
      End: () => focusTab(tabs.length - 1),
    };
    const handler = keys[event.key];
    if (handler) {
      event.preventDefault();
      handler();
    }
  };

  const current = tabs[active];

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        className="flex gap-1 overflow-x-auto border-b border-neutral-200 [scrollbar-width:none]"
      >
        {tabs.map((tab, index) => {
          const selected = index === active;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.id}`}
              aria-selected={selected}
              // Only the active panel is mounted, so only it can be referenced.
              aria-controls={selected ? `${baseId}-panel-${tab.id}` : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => onActiveChange(index)}
              onKeyDown={onKeyDown}
              className={`relative shrink-0 px-3 py-3 text-[15px] sm:px-4 sm:text-base font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold ${
                selected ? "text-espresso" : "text-ink-soft hover:text-espresso"
              }`}
            >
              {tab.label}
              {selected && (
                <motion.span
                  layoutId={`${baseId}-indicator`}
                  className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-gold"
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={current.id}
          role="tabpanel"
          id={`${baseId}-panel-${current.id}`}
          aria-labelledby={`${baseId}-tab-${current.id}`}
          tabIndex={0}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className="pt-8 focus-visible:outline-none"
        >
          {current.content}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
