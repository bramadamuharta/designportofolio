import { BrushLink } from '@/components/kit/Actions';
import { Hand, Paper } from '@/components/kit/Paper';
import { letter } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/**
 * Figma "About me CTA": a handwritten letter taped over a dimmed, desaturated
 * photograph, ending in the lime brush that leads to the About page. The
 * section's heading is the letter's own greeting, so nothing is added that the
 * design does not show.
 */
export function AboutLetter() {
  const { t } = useI18n();
  const photo = letter.backdrop;

  return (
    <section aria-labelledby="letter-title" className="relative isolate grid min-h-[680px] place-items-center overflow-clip px-(--margin) py-24">
      <img
        src={photo.src}
        srcSet={photo.srcSet}
        sizes="100vw"
        width={photo.width}
        height={photo.height}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-20 size-full object-cover object-[50%_35%] grayscale-[0.85]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(10_13_20)_0%,rgb(10_13_20/0)_22%,rgb(10_13_20/0)_78%,rgb(10_13_20)_100%),linear-gradient(rgb(10_13_20/0.62),rgb(10_13_20/0.62))]" /* taste-skill-ignore: neutral scrim over a photograph */
      />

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
        <Hand as="h2" soft className="text-[clamp(1.25rem,1rem+0.6vw,1.625rem)]">
          <span id="letter-title">{t(letter.greeting)}</span>
        </Hand>
        <Hand className="text-[clamp(1.5rem,1.1rem+1.1vw,2.125rem)]">{t(letter.body)}</Hand>
        <Hand soft className="text-[clamp(1.5rem,1.1rem+1.1vw,2.125rem)]">
          {t(letter.afterthought)}
        </Hand>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <BrushLink to={letter.cta.to} className="-ml-4 scale-90 sm:scale-100">
            {t(letter.cta.label)}
          </BrushLink>
          <Hand as="p" className="ml-auto rotate-4 text-[clamp(1.75rem,1.3rem+1vw,2.25rem)]">
            {letter.signature}
          </Hand>
        </div>
      </Paper>
    </section>
  );
}
