import { useEffect, useRef } from 'react';
import { useReducedMotion, useScroll } from 'motion/react';
import { BrushLink } from '@/components/kit/Actions';
import { Hand, Paper } from '@/components/kit/Paper';
import { letter } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/**
 * Figma "About me CTA": a handwritten letter taped over a dimmed, desaturated
 * photograph, ending in the yellow brush that leads to the About page. The
 * section's heading is the letter's own greeting, so nothing is added that the
 * design does not show.
 *
 * The photograph is a parallax layer: it is taller than the section and moves
 * at a fraction of the scroll, so the letter seems to float above it. The
 * fades at its top and bottom belong to the window it is seen through, not to
 * the photograph, so they stay put while it moves. No movement under reduced
 * motion.
 */
export function AboutLetter() {
  const { t } = useI18n();
  const photo = letter.backdrop;
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion() ?? false;
  // 0 when the section's top enters the bottom of the screen, 1 when its
  // bottom leaves the top.
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] });
  const image = useRef<HTMLImageElement>(null);

  // The photograph travels from 14% up to 14% down across that range, written
  // straight to its style (no React render per frame).
  useEffect(() => {
    const el = image.current;
    if (!el) return;
    const place = (progress: number) => {
      el.style.transform = reduced ? '' : `translateY(${-14 + 28 * progress}%)`;
    };
    place(scrollYProgress.get());
    return scrollYProgress.on('change', place);
  }, [scrollYProgress, reduced]);

  return (
    <section
      ref={section}
      aria-labelledby="letter-title"
      className="relative isolate grid min-h-[680px] place-items-center overflow-clip px-(--margin) py-24"
    >
      {/* The window onto the photograph: it holds the fades and the scrim. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_78%,transparent)]" /* taste-skill-ignore: alpha mask fades the photograph into the wood */
      >
        <img
          ref={image}
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="100vw"
          width={photo.width}
          height={photo.height}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-x-0 -top-[18%] h-[136%] w-full object-cover object-[50%_35%] grayscale-[0.85] will-change-transform"
        />
        <div className="absolute inset-0 bg-scrim" />
      </div>

      <Paper
        ruled
        rule="clamp(34px, 26px + 1.3vw, 46px)"
        ruleStart="clamp(96px, 80px + 2.6vw, 118px)"
        marginX="clamp(40px, 22px + 3.9vw, 78px)"
        tilt={1.5}
        taped="-top-5 left-[38%]"
        tapeWidth={170}
        className="w-full max-w-[760px] pt-[clamp(62px,50px+2.4vw,84px)] pr-[clamp(20px,8px+3.5vw,56px)] pb-8 pl-[clamp(56px,34px+4.5vw,102px)]"
      >
        <Hand as="h2" soft className="text-[clamp(1.125rem,0.95rem+0.5vw,1.375rem)]">
          <span id="letter-title">{t(letter.greeting)}</span>
        </Hand>
        <Hand className="text-[clamp(1.25rem,1rem+0.9vw,1.75rem)]">{t(letter.body)}</Hand>
        <Hand soft className="text-[clamp(1.25rem,1rem+0.9vw,1.75rem)]">
          {t(letter.afterthought)}
        </Hand>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <BrushLink to={letter.cta.to} className="-ml-4 scale-90 sm:scale-100">
            {t(letter.cta.label)}
          </BrushLink>
          <Hand as="p" className="ml-auto rotate-4 text-[clamp(1.5rem,1.15rem+0.9vw,1.875rem)]">
            {letter.signature}
          </Hand>
        </div>
      </Paper>
    </section>
  );
}
