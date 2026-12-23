import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/**
 * A prototype standing on the sky, with a real Pause/Play button. It plays only
 * while it is on screen (and `on`, where a page holds several and shows one);
 * under reduced motion it stands still on its scene's own resting beat until
 * the visitor presses Play.
 */
export function Stand({
  label,
  on = true,
  children,
}: {
  /** What the prototype shows, for screen readers. */
  label: string;
  on?: boolean;
  children: (playing: boolean) => ReactNode;
}) {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  // The visitor's own choice once they make one; until then only reduced motion holds it.
  const [choice, setChoice] = useState<boolean | null>(null);
  const paused = choice ?? reduced;
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setSeen(entry!.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="case-phone">
      {children(on && seen && !paused)}
      <button
        type="button"
        onClick={() => setChoice(!paused)}
        className="case-phone-pause space-glass space-button cursor-pointer px-4 py-1.5 text-[0.9375rem]"
      >
        {paused ? t(caseStudyUi.play) : t(caseStudyUi.pause)}
        <span className="sr-only">: {label}</span>
      </button>
    </div>
  );
}
