# CLAUDE.md

Portfolio site: static, animated, content-as-files. See `README.md` for the
stack table and the authoring guide; this file covers only what an agent needs
that the README does not say.

## Design direction comes from the skill, not from defaults

`.claude/skills/design-taste-frontend/` holds a vendored copy of **tasteskill**.
Invoke it before building, restyling or reviewing any public-facing page, hero
or section. Do not invent an art direction — the skill deals researched
directions and you choose among them.

### The art direction is now given by Figma

The site follows the Figma file **"Portofolio Web"** (key `9HX1C0I6DSHkG1Ww1M5FPB`): a
dark ground with a **paper world** laid on it — lined letters, photo prints, washi tape,
pins and clips, a lime brush stroke. That direction was decided by the designer, not
dealt by the skill, so do not redraw it. The skill still governs everything the paper
does not need, and its gate still runs.

Where Figma uses a device the house rules ban, the rule wins **unless the device is the
paper itself**. Decided so far:

| Figma device | Decision | Why |
| --- | --- | --- |
| Shadows on letters and photo prints | **Kept**, paper only (`--shadow-letter`, `--shadow-print`) | A sheet lifting off the ground is the concept. Nothing else on the page gets a shadow. |
| Ruled lines and the red margin line | **Kept**, drawn as the paper's own background | Texture of the artefact, not page rules. Every flagged line carries `taste-skill-ignore` with the reason. |
| Cream paper `#f6f0e1` (inspector: palette-cream) | **Kept** | It is the letter paper, never a page ground. The page ground is `#0a0d14`. |
| Four faces: Archivo, Caveat, Patrick Hand, Permanent Marker (inspector: font-count) | **Kept** | Archivo is the text face. **Caveat Regular** sets the very large section titles (`font-display`, `text-display`/`text-giant`), Caveat Bold is the handwriting on paper (`font-hand`). **Patrick Hand** is for handwritten annotations on the page: sub-lines, captions, lime notes (`font-title`). Permanent Marker appears only on the brush. Running text is always Archivo. |
| JetBrains Mono for eyebrows and print captions | **Dropped** | Monospace is banned and not core. Captions are Archivo, sentence case. |
| Tiny tracked mono eyebrows ("01 · CASE BRIEF") | **Adapted** | `SectionHead`'s `kicker`: lime Archivo, 16px, sentence case, no index number, inside the heading. |
| Uppercase nav labels on some frames | **Adapted** | Sentence case everywhere, as on the home frame. |
| Every print and shot tilted at its own angle (works list, gallery) | **Adapted** (Brama, 2026-12-02) | Too many angles at once made the home page feel overwhelming. Prints and shots in a list or band rest straight and swing a little only on hover or keyboard focus (`hoverTilt`). Single hero objects (the hero note, the letter) keep their tilt. |
| Handwritten "No. 01" corner notes on prints | **Dropped** | Index numbering is banned and the order means nothing. `PhotoPrint`'s `note` prop remains for real notes. |
| Frosted (backdrop-blur) photo-index pill in the hero | **Adapted** | Flat `bg-ground/60` pill, no blur (no glass). Its segments are real buttons. |
| Edge fades on the gallery marquee, hand-drawn wave rule in the footer | **Dropped** | Nothing fades into anything; no thin rules. Space does the work. |
| Faint street-map behind Career Journey | **Dropped for now** | ~70 decorative vectors that could not be exported from the sandbox, and decorative shapes are banned. Revisit only as a real map of the route. |
| No h1 on the hero (the photo leads) | **Adapted** | The note's first line is the page's `h1`; the inspector's `small-title` WARN is accepted. |
| Light theme | **Removed** | Figma is dark only. `theme.tsx` is gone; do not reintroduce a toggle. |
| Hand-drawn fasteners (clip, pin, nail and band, tape, binder clip) and brush stroke | **Redrawn** in `src/assets/fasteners/` at the Figma sizes | The Figma exports could not be downloaded from the build sandbox. Replace each file with the Figma export of the same name when available; the components need no change. |

Tokens live in `src/styles/index.css` and are exposed as Tailwind utilities (`bg-ground`,
`text-slate`, `bg-paper`, `font-title`, `font-hand`, `font-marker`…). Two contrast limits
to respect: **`--slate` (#5e6880) is 3.5:1 — large type (24px+) only**; text at reading
size that should look muted uses `--muted` (6.4:1).

The primitives are in `src/components/kit/` (`Paper`/`Hand`, `PhotoPrint`, `Fastener`/`Tape`,
`Pill`, `BrushLink`, `SectionHead`) and the bar is `src/components/SiteNav.tsx`. Build every
page from them; `/kit` renders all of them on one sheet for review (lazy, noindex, not
linked). Navigation copy is in `src/content/site.ts` (`nav`), like all other copy.

The skill's scripts need a Chrome binary. In this cloud environment Chromium
refuses to start as root without a flag, so point `CHROME_PATH` at a wrapper
rather than at the binary:

```bash
printf '#!/usr/bin/env bash\nexec /opt/pw-browsers/chromium --no-sandbox --disable-dev-shm-usage "$@"\n' > /tmp/chrome.sh && chmod +x /tmp/chrome.sh && export CHROME_PATH=/tmp/chrome.sh
```

Run the gate on the production build, never the dev server. The `--allow` list is
exactly the paper devices kept in the table above; do not grow it without adding a row:

```bash
npm run build && npx vite preview --port 4173 & node .claude/skills/design-taste-frontend/scripts/lint.mjs src index.html && node .claude/skills/design-taste-frontend/scripts/inspect.mjs http://127.0.0.1:4173 --allow shadow,gradient,palette-cream,font-count
```

Known inspector false positive: `eyebrow` on the Career Journey's last caption above the
"?" slot (the slot is not a heading).

### Playground (`/playground`)

An endless canvas of shots (`src/components/playground/`). One block of equal
4:3 cells, each column staggered, is tiled in every direction (`layout.ts`);
only blocks near the viewport are mounted and panning moves one transformed
layer, so React renders only when the set of blocks changes. The block at the
world origin is the real one (buttons, tab order, focus pans it into view);
every other block is a visual repeat, `aria-hidden` and out of the tab order
but still clickable. The List view is the accessible alternative and the
default under reduced motion, where drag also has no inertia. Category filter
sits in the floating bottom bar (All by default); the Canvas/List switch is in
the top bar.

Shots are listed in `src/content/playground.ts` (validated at load) and their
files live in `src/assets/shots/`. Accepted inspector findings on this page:
`still-page` (the canvas moves on input, not on load) and `pinned-over-picture`
(the opening "Playground" note sits on its own paper and lifts away on the
first move).

Content that is still missing is listed at the top of `src/content/site.ts` (team photos).
The home Design Gallery shows the Playground's shots, so there is one list of shots. Never fill a gap with a placeholder colour block or invented work.

## Rules

1. **Content never goes in components.** A case study is one `.mdx` file in
   `src/content/case-studies/`. If a change would hardcode copy, a project name
   or a metric into a `.tsx` file, it belongs in frontmatter or prose instead.
2. **Frontmatter changes go through `src/content/schema.ts`.** Adding a field
   means adding it to `CaseStudyFrontmatter` and validating it in
   `parseCaseStudy`, so a typo fails the build with the file named.
3. **Never pair an eager glob with a lazy glob over the same files.** That is
   what `plugins/case-studies.ts` exists to avoid; it defeats code splitting and
   folds every case study body into the entry chunk. If you need more metadata
   on the index page, extend the virtual module, not the runtime glob.
4. **Every image gets `width` and `height`**, and `loading="lazy"` unless it is
   above the fold. Import images; never write their paths as strings.
5. **Every animation respects `prefers-reduced-motion`** — `useReducedMotion()`
   for JS-driven motion. The CSS fallback in `src/styles/index.css` is a safety
   net, not a licence to skip the hook.
6. **Interactive controls must be real controls.** `ImageCompare` is driven by a
   `range` input rather than pointer maths so it is keyboard-operable and
   announced by screen readers. Hold new components to that bar.
7. **Verify in a browser, not just in the build log.** `npm run build` passing
   is not evidence the page renders. Serve `dist` and look at it.
8. **Never screenshot a page by growing the viewport to its full height**
   (`fullPage: true` or a tall window). The hero is `100svh`, so it grows with
   the viewport and the capture lies. Capture viewport-sized frames while
   scrolling and stitch them.
9. **The Career Journey string is measured**, not drawn
   (`src/components/home/CareerJourney.tsx`): it is drawn through the pins'
   rendered positions after layout and on resize. Do not hardcode its path.

## Before saying a change works

```bash
npm run typecheck && npm run build
```

The build must finish with no Rolldown warnings. `INEFFECTIVE_DYNAMIC_IMPORT`
or a chunk-size warning means rule 3 was broken, not that the limit needs
raising.

## Deployment

The site is hosted on **Vercel**: pushes to `main` deploy to production, every
other branch gets a preview URL. `vercel.json` rewrites unknown paths to
`index.html`, which is what makes deep links such as `/case/<slug>` work.
The site is served from the domain root, so leave `BASE_PATH` unset (it
defaults to `/`); do not hardcode it.

`.github/workflows/ci.yml` only runs typecheck and build — it does not deploy.
`plugins/spa-fallback.ts` is kept so the build still works on GitHub Pages or
any host without rewrites; it is harmless on Vercel.
