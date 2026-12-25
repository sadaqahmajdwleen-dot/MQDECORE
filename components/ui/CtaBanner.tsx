import type { ReactNode } from "react";
import Parallax from "@/components/motion/Parallax";
import { FadeIn } from "@/components/motion/Reveal";
import ProjectPlaceholder from "@/components/projects/ProjectPlaceholder";
import ButtonLink from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import MarbleBackdrop from "@/components/ui/MarbleBackdrop";
import { ArrowRightIcon } from "@/components/ui/Icons";

type CtaBannerProps = {
  title: string;
  text: string;
  cta: { label: string; href: string };
  /** Decorative image for the right side (placeholder scene or real image). */
  backdrop?: ReactNode;
  id?: string;
};

/** Dark rounded call-to-action banner with an interior image fading in from the right. */
export default function CtaBanner({ title, text, cta, backdrop, id = "cta-title" }: CtaBannerProps) {
  return (
    <section aria-labelledby={id} className="py-14 lg:py-20">
      <Container>
        <FadeIn
          y={32}
          className="relative isolate overflow-hidden rounded-md bg-espresso shadow-[0_24px_60px_-28px_rgba(13,12,11,0.75)]"
        >
          <MarbleBackdrop id={`${id}-marble`} seed={23} className="-z-20 opacity-80" />
          <div className="absolute inset-y-0 right-0 -z-10 w-full sm:w-[62%]">
            <Parallax distance={50}>
              <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_45%)]">
                {backdrop ?? <ProjectPlaceholder kind="hospitality" />}
              </div>
            </Parallax>
          </div>
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-espresso via-espresso/85 to-espresso/20" />
          <div className="absolute -top-20 left-1/3 -z-10 size-72 rounded-full bg-gold/15 blur-3xl" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[3px] border border-gold-light/25" />

          <div className="flex flex-col items-start gap-6 px-7 py-10 sm:px-12 sm:py-12 md:flex-row md:items-center md:justify-between lg:px-14">
            <div className="max-w-[520px]">
              <h2
                id={id}
                className="font-display text-[1.75rem] leading-tight font-semibold text-balance text-white sm:text-[2.1rem]"
              >
                {title}
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-white/80 sm:text-[15px]">{text}</p>
            </div>
            <ButtonLink href={cta.href} size="lg" className="group shrink-0">
              {cta.label}
              <ArrowRightIcon
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={2}
              />
            </ButtonLink>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
