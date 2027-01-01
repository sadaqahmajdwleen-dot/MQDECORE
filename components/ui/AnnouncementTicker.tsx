import type { ComponentType, CSSProperties, SVGProps } from "react";
import { DeliveryIcon } from "@/components/ui/Icons";

type AnnouncementTickerProps = {
  message: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  /** Seconds for one full loop. Higher is slower. */
  duration?: number;
  /** Positioning only; the look lives in the component. */
  className?: string;
};

/** Repeats per half of the track: enough to fill wide screens without a gap. */
const REPEATS = 6;

/**
 * Slim black and gold bar with a continuously scrolling message (styles: `.ticker` in globals.css).
 * The track holds two identical halves and moves by exactly one, so the loop has no visible seam.
 * It pauses on hover. With reduced motion, the message is shown once, centred and still.
 */
export default function AnnouncementTicker({
  message,
  icon: Icon = DeliveryIcon,
  duration = 55,
  className = "",
}: AnnouncementTickerProps) {
  return (
    <div className={`ticker ${className}`} style={{ "--ticker-duration": `${duration}s` } as CSSProperties}>
      {/* Screen readers get the message once; the scrolling copies are decorative. */}
      <p className="sr-only">{message}</p>
      <div aria-hidden="true" className="ticker-track">
        {[0, 1].map((half) => (
          <div key={half} className="ticker-group">
            {Array.from({ length: REPEATS }, (_, index) => (
              <span key={index} className="ticker-item">
                <Icon className="size-[18px] shrink-0 text-gold sm:size-5" strokeWidth={1.4} />
                <span>{message}</span>
                <span className="ticker-separator" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
