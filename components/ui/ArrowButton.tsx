import type { ComponentProps } from "react";
import ButtonLink from "@/components/ui/Button";
import { ArrowRightIcon } from "@/components/ui/Icons";

/** ButtonLink with the arrow used on the design's main actions. */
export default function ArrowButton({ children, className = "", ...props }: ComponentProps<typeof ButtonLink>) {
  return (
    <ButtonLink {...props} className={`group ${className}`}>
      {children}
      <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
    </ButtonLink>
  );
}
