import { useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import { InfiniteCanvas } from "@/components/playground/InfiniteCanvas";
import { Dropdown } from "@/components/playground/Dropdown";
import { Lightbox } from "@/components/playground/Lightbox";
import { ShotList } from "@/components/playground/ShotList";
import {
  categories,
  playground,
  shots,
  type CategoryKey,
} from "@/content/playground";
import { ui } from "@/content/site";
import { SiteNav } from "@/components/SiteNav";
import { useI18n } from "@/lib/i18n";

type Filter = CategoryKey | "all";
type View = "canvas" | "list";

/**
 * The Playground: every design shot on an endless canvas you drag around,
 * under the same bar as every other page, and a floating bar at the bottom
 * with two selects, View (Grid or List) and Category (All by default).
 */
export function Playground() {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const [filter, setFilter] = useState<Filter>("all");
  // Reduced motion opens on the plain list; the canvas is one tap away.
  const [chosenView, setView] = useState<View | null>(null);
  const view: View = chosenView ?? (reduced ? "list" : "canvas");
  const [open, setOpen] = useState<number | null>(null);
  // The canvas drifts on its own; moving content needs a way to stop it.
  const [drifting, setDrifting] = useState(true);

  const visible = useMemo(
    () =>
      filter === "all" ? shots : shots.filter((s) => s.category === filter),
    [filter],
  );
  const used = useMemo(
    () =>
      (Object.keys(categories) as CategoryKey[]).filter((k) =>
        shots.some((s) => s.category === k),
      ),
    [],
  );

  return (
    <div className={view === "canvas" ? "h-dvh overflow-hidden" : "min-h-dvh"}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-ground"
      >
        {t(ui.skipToContent)}
      </a>

      <SiteNav solid />

      <main id="main">
        <h1 className="sr-only">
          {t(playground.title)}, {t(playground.intro)}
        </h1>
        {visible.length === 0 ? (
          <p className="grid h-dvh place-items-center font-title text-[1.75rem] text-muted">
            {t(playground.empty)}
          </p>
        ) : view === "canvas" ? (
          <InfiniteCanvas
            key={filter}
            shots={visible}
            onOpen={setOpen}
            reducedMotion={reduced}
            drift={drifting && !reduced && open === null}
          />
        ) : (
          <ShotList shots={visible} onOpen={setOpen} />
        )}
      </main>

      {/* Floating bar: view and category. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-[clamp(0.75rem,2vw,1.5rem)]">
        <div
          className="pointer-events-auto flex items-center gap-1 rounded-full bg-surface p-1.5 shadow-[0_12px_30px_rgb(0_0_0/0.45)]" /* taste-skill-ignore: floats over the canvas */
        >
          <Dropdown<View>
            label={t(playground.viewLabel)}
            value={view}
            onChange={setView}
            options={[
              { value: "canvas", label: t(playground.grid) },
              { value: "list", label: t(playground.list) },
            ]}
          />
          <Dropdown<Filter>
            label={t(playground.filterLabel)}
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: t(playground.all) },
              ...used.map((key) => ({ value: key, label: t(categories[key]) })),
            ]}
          />
          {view === "canvas" && !reduced ? (
            <button
              type="button"
              onClick={() => setDrifting((d) => !d)}
              aria-label={`${t(playground.motionLabel)}: ${t(drifting ? playground.pause : playground.play)}`}
              className="flex min-h-10 items-center gap-2 rounded-full px-4 text-[0.9375rem] whitespace-nowrap text-ink transition-colors hover:bg-ink/10"
            >
              <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3">
                {drifting ? (
                  <path
                    d="M3.5 2v8M8.5 2v8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                ) : (
                  <path d="M3 1.8v8.4L10 6z" fill="currentColor" />
                )}
              </svg>
              <span className="font-medium">
                {t(drifting ? playground.pause : playground.play)}
              </span>
            </button>
          ) : null}
        </div>
      </div>

      <Lightbox shots={visible} index={open} onChange={setOpen} />
    </div>
  );
}
