import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import frame from "@/assets/frames/wood-frame.webp";
import { hero } from "@/content/site";
import { HeroNote } from "./HeroNote";
import { useI18n } from "@/lib/i18n";

/**
 * The hero: a wooden picture frame in the middle of the table, the
 * photographs of Brama's world cross-fading inside it on their own, and the
 * lined note taped over the frame's lower-right corner. The note's first line
 * is the page's h1.
 *
 * It sits under the bar and fits whole on a desktop screen 800px tall: the
 * frame takes the height that is left (minus breathing room) and keeps its
 * own proportions.
 *
 * The photographs advance every `hero.interval` seconds with no controls;
 * under reduced motion they do not advance at all. With a mouse on the
 * painting it is lit like a torch in a dark room: a circle of light follows
 * the pointer and the rest of the picture goes dark.
 */

/** The frame image: 1920×1220 with a 120px moulding around a 1680×980 (12:7) opening, the photographs' shape. */
const FRAME = { w: 1920, h: 1220, border: 120 };
const insetX = `${(FRAME.border / FRAME.w) * 100}%`;
const insetY = `${(FRAME.border / FRAME.h) * 100}%`;

export function HomeHero() {
  const { t } = useI18n();
  const torch = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);

  /** The torch follows the mouse across the photograph. */
  const aim = (e: React.PointerEvent) => {
    const el = torch.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--tx", `${e.clientX - r.left}px`);
    el.style.setProperty("--ty", `${e.clientY - r.top}px`);
  };
  const reduced = useReducedMotion() ?? false;
  const [current, setCurrent] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const total = hero.photos.length;
  const playing = total > 1 && !reduced;

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      setPrevious(current);
      setCurrent((current + 1) % total);
    }, hero.interval * 1000);
    return () => window.clearTimeout(id);
  }, [playing, current, total]);

  return (
    <section
      aria-labelledby="hero-title"
      className="wrap relative flex flex-col items-center pt-6 pb-12 lg:h-[calc(100svh-84px)] lg:min-h-[560px] lg:justify-center lg:pt-5 lg:pb-11"
    >
      {/* The frame and its note. On desktop the wrapper is exactly as wide as
          the frame, so the note can be taped over the frame's corner. */}
      <div className="relative flex w-full flex-col items-center gap-10 lg:h-full lg:max-h-[860px] lg:w-auto lg:max-w-full">
        {/* The frame: as tall as the space allows on desktop, as wide as the
          column on phones, always in the frame image's proportions. */}
        <div
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            aim(e);
            setLit(true);
          }}
          onPointerMove={aim}
          onPointerLeave={() => setLit(false)}
          className="relative aspect-[1920/1220] w-full lg:h-full lg:w-auto lg:max-w-full"
        >
          <div
            className="absolute overflow-hidden bg-surface"
            style={{ inset: `${insetY} ${insetX}` }}
          >
            {/* Only three photographs are mounted: the one fading out, the
              current one, and the next (so it has loaded before its turn). */}
            {hero.photos.map((photo, i) => {
              const next = (current + 1) % total;
              if (i !== current && i !== previous && i !== next) return null;
              return (
                <img
                  key={photo.src}
                  src={photo.src}
                  srcSet={photo.srcSet}
                  sizes="(min-width: 1024px) 1000px, 92vw"
                  width={photo.width}
                  height={photo.height}
                  alt={i === current ? t(photo.alt) : ""}
                  aria-hidden={i === current ? undefined : true}
                  loading="eager"
                  fetchPriority={i === 0 ? "high" : "low"}
                  decoding="async"
                  className={`absolute inset-0 size-full object-cover transition-[opacity,scale] ease-[cubic-bezier(.22,1,.36,1)] ${
                    reduced ? "duration-0" : "duration-[1400ms]"
                  } ${i === current ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
                />
              );
            })}
            {/* The torch: with the mouse on the painting, everything but a
                circle round the pointer goes dark. */}
            <div
              ref={torch}
              aria-hidden="true"
              className={`torch pointer-events-none absolute inset-0 transition-opacity duration-300 ${lit ? "opacity-100" : "opacity-0"}`}
            />
          </div>
          <img
            src={frame}
            width={FRAME.w}
            height={FRAME.h}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="async"
            className="pointer-events-none absolute inset-0 size-full drop-shadow-[0_18px_22px_rgb(0_0_0/0.55)]" /* taste-skill-ignore: the frame lifts off the table, like the paper */
          />
        </div>

        {/* Under the frame on phones and tablets; taped over its lower-right
            corner on desktop. Click it to read it up close. */}
        <HeroNote className="w-full max-w-[360px] self-end lg:absolute lg:right-[-1%] lg:bottom-[17px] lg:w-[min(360px,42%)] xl:right-[-8%]" />
      </div>
    </section>
  );
}
