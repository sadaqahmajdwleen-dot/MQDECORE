import ButtonLink from "@/components/ui/Button";
import { FadeIn } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import DevNote from "@/components/ui/DevNote";
import DottedUsMap from "@/components/ui/DottedUsMap";
import { ArrowRightIcon, CheckCircleIcon } from "@/components/ui/Icons";
import SectionHeading from "@/components/ui/SectionHeading";
import { nationwideCoverage } from "@/lib/site-data";

export default function NationwideCoverage() {
  const { verified, eyebrow, titleLines, description, cta, features, mapPins } =
    nationwideCoverage;

  // Unverified coverage claims must never ship to the public site.
  if (!verified && process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <section aria-labelledby="coverage-title" className="pt-20 lg:pt-28">
      <Container>
        {!verified && (
          <DevNote className="mb-3">
            Unconfirmed coverage claims — this block is hidden in production until verified.
          </DevNote>
        )}
        {/*
          Mobile: one column (text → map → features).
          Tablet (md): 2 columns — text and features on the left, map on the right.
          Desktop (lg): 3 columns — text | map | features.
        */}
        <FadeIn className="grid items-center gap-8 rounded-xl bg-[#f2ede5] px-6 py-8 ring-1 ring-black/[0.03] sm:px-10 md:grid-cols-2 md:gap-x-10 md:gap-y-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-10 lg:px-12 lg:py-7">
          {/* LEFT — heading, description, CTA */}
          <div className="md:col-start-1 md:row-start-1">
            <SectionHeading
              id="coverage-title"
              eyebrow={eyebrow}
              size="md"
              title={titleLines.map((line) => (
                <span key={line} className="sm:block">
                  {line}{" "}
                </span>
              ))}
            />
            <p className="mt-3 max-w-[420px] text-sm leading-6 text-neutral-700">
              {description}
            </p>
            <ButtonLink href={cta.href} className="group mt-4 h-10">
              {cta.label}
              <ArrowRightIcon
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={2}
              />
            </ButtonLink>
          </div>

          {/* CENTER — decorative dotted map */}
          <div className="md:col-start-2 md:row-span-2 md:row-start-1 lg:row-span-1">
            <DottedUsMap
              pins={mapPins}
              className="mx-auto w-full max-w-[380px]"
            />
          </div>

          {/* RIGHT — feature list */}
          <ul className="space-y-4 md:col-start-1 md:row-start-2 lg:col-start-3 lg:row-start-1 lg:space-y-5">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-3">
                <CheckCircleIcon className="size-7 shrink-0 text-gold" strokeWidth={1.5} />
                <span className="text-sm font-semibold text-espresso">{feature}</span>
              </li>
            ))}
          </ul>
        </FadeIn>
      </Container>
    </section>
  );
}
