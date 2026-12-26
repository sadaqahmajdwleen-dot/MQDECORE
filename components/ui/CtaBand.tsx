import type { ReactNode } from "react";
import { FadeIn } from "@/components/motion/Reveal";
import Container from "@/components/ui/Container";
import ImageSlot from "@/components/ui/ImageSlot";
import MarbleBackdrop from "@/components/ui/MarbleBackdrop";
import type { ImageKey } from "@/lib/images";

type BandProps = {
  title: string;
  text: string;
  id: string;
  /** Button or form. */
  children: ReactNode;
};

const titleClass = "font-display leading-[1.08] font-medium text-balance text-gold-light";
const textClass = "mt-3 text-base leading-7 text-pretty text-white/80";

/** Full-width dark band: centred message with a photo at each side. */
export function CenteredCtaBand({
  title,
  text,
  id,
  leftImage,
  rightImage,
  children,
}: BandProps & { leftImage: ImageKey; rightImage: ImageKey }) {
  return (
    <section aria-labelledby={id} className="relative isolate overflow-hidden bg-espresso">
      <MarbleBackdrop id={`${id}-marble`} seed={23} className="-z-20" />
      <div className="absolute inset-y-0 left-0 -z-10 hidden w-[26%] [mask-image:linear-gradient(to_left,transparent,black_60%)] sm:block">
        <ImageSlot name={leftImage} layout="fill" tone="dark" sizes="26vw" />
      </div>
      <div className="absolute inset-y-0 right-0 -z-10 hidden w-[26%] [mask-image:linear-gradient(to_right,transparent,black_60%)] sm:block">
        <ImageSlot name={rightImage} layout="fill" tone="dark" sizes="26vw" />
      </div>

      <Container className="py-20 text-center lg:py-24">
        <FadeIn className="mx-auto max-w-[620px]">
          <h2 id={id} className={`${titleClass} text-[2.1rem] sm:text-[2.6rem] lg:text-[3rem]`}>
            {title}
          </h2>
          <p className={textClass}>{text}</p>
          <div className="mt-7 flex justify-center">{children}</div>
        </FadeIn>
      </Container>
    </section>
  );
}

/** Full-width dark band: message on the left, photo on the right. */
export function SplitCtaBand({ title, text, id, image, children }: BandProps & { image: ImageKey }) {
  return (
    <section aria-labelledby={id} className="relative isolate flex flex-col overflow-hidden bg-espresso">
      <MarbleBackdrop id={`${id}-marble`} seed={31} className="-z-20" />
      <Container className="py-16 md:py-20 lg:py-24">
        <FadeIn className="max-w-[480px] md:max-w-[46%] lg:max-w-[480px]">
          <h2 id={id} className={`${titleClass} text-[2rem] sm:text-[2.4rem] lg:text-[2.75rem]`}>
            {title}
          </h2>
          <p className={textClass}>{text}</p>
          <div className="mt-7">{children}</div>
        </FadeIn>
      </Container>
      <div className="relative -z-10 h-[200px] [mask-image:linear-gradient(to_bottom,transparent,black_35%)] sm:h-[260px] md:absolute md:[mask-image:linear-gradient(to_right,transparent,black_42%)] md:inset-y-0 md:right-0 md:h-auto md:w-[50%]">
        <ImageSlot name={image} layout="fill" tone="dark" sizes="(min-width: 768px) 50vw, 100vw" />
      </div>
    </section>
  );
}
