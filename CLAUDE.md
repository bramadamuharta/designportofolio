# CLAUDE.md

Portfolio site: static, animated, content-as-files. See `README.md` for the
stack table and the authoring guide; this file covers only what an agent needs
that the README does not say.

## Working process

Every session follows the same process, so that work does not change style from
one session to the next. The project vendors these skills in `.claude/skills/`
(provenance in each folder's `VENDORED.md`, refresh with `scripts/vendor-skills.sh`):

| Skill | Use it for |
| --- | --- |
| `using-superpowers` | Start of every session: check which skills apply before acting. |
| `brainstorming` | A new feature or section that is not decided yet. Not for reopening a decision already in the design table below. |
| `writing-plans`, `executing-plans` | Any change touching more than a couple of files. |
| `systematic-debugging` | Any bug (a blank page, a broken animation) before proposing a fix. |
| `verification-before-completion` | Before saying anything works: run "Before saying a change works" below and look at the page in a browser. |
| `requesting-code-review`, `receiving-code-review` | Reviewing a finished change, and weighing review comments. |
| `vercel-react-best-practices` | Writing or reviewing any React code. The site is a client-only Vite SPA: apply the `rerender-*`, `rendering-*`, `bundle-*`, `client-*`, `js-*` and `advanced-*` rules; the `server-*` rules and anything Next.js-specific do not apply. |
| `design-taste-frontend` | Any public-facing page or section (see below). |

Upstream the superpowers skills are called `superpowers:<name>`; here each is
plain `<name>`.

Where a skill and this file disagree, **Brama's instructions win, then this
file, then the skill**. In particular:

1. **No commit, push, branch or worktree unless Brama asks.** Skip the steps in
   `writing-plans`, `executing-plans`, `finishing-a-development-branch` and
   `using-git-worktrees` that commit after each task or open branches on their own.
2. **Brama previews on his own machine** (`npm run dev`, localhost:5173) before
   anything is pushed. Several sessions may edit that working copy at once, so a
   session writing into it must first check the file has not changed since it
   last read it, and merge into the current version rather than replace it.
   Keep one area per session (home, works/case studies, playground).
3. **Tests are Vitest** (`npm test`, files `*.test.ts` beside the code, run in
   Node through the site's own Vite config). They cover pure logic: slide
   order, the Playground layout, the gallery's bands, frontmatter validation,
   `periodOf`. Follow `test-driven-development` for any new or changed logic:
   keep it in a plain `.ts` module beside its component (as `bands.ts` is for
   `DesignGallery.tsx`) so it can be tested without React, and expect literal
   values worked out by hand. A test added for code that already exists must be
   seen to fail once, by breaking the code on purpose, before it is trusted.
   Animation, layout on screen and interaction are verified in a browser.

## Design direction comes from the skill, not from defaults

`.claude/skills/design-taste-frontend/` holds a vendored copy of **tasteskill**.
Invoke it before building, restyling or reviewing any public-facing page, hero
or section. Do not invent an art direction — the skill deals researched
directions and you choose among them.

### The art direction is now given by Figma

The site follows the Figma file **"Portofolio Web"** (key `9HX1C0I6DSHkG1Ww1M5FPB`): a
dark ground with a **paper world** laid on it — lined letters, photo prints, washi tape,
pins and clips, a brush stroke (lime in Figma, yellow `#ffb700` on the site since 2026-12-03). That direction was decided by the designer, not
dealt by the skill, so do not redraw it. The skill still governs everything the paper
does not need, and its gate still runs.

Where Figma uses a device the house rules ban, the rule wins **unless the device is the
paper itself**. Decided so far:

| Figma device | Decision | Why |
| --- | --- | --- |
| Shadows on letters and photo prints | **Kept**, paper only (`--shadow-letter`, `--shadow-print`) | A sheet lifting off the ground is the concept. Nothing else on the page gets a shadow. |
| Ruled lines and the red margin line | **Kept**, drawn as the paper's own background | Texture of the artefact, not page rules. Every flagged line carries `taste-skill-ignore` with the reason. |
| Cream paper `#f6f0e1` (inspector: palette-cream) | **Kept** | It is the letter paper, never a page ground. The page ground is `#0a0d14`. |
| Four faces: Archivo, Caveat, Patrick Hand, Permanent Marker (inspector: font-count) | **Kept** | Archivo is the text face. **Caveat Regular** sets the very large section titles (`font-display`, `text-display`/`text-giant`). **Patrick Hand** is every handwritten line: on paper (`font-hand`; Caveat Bold was too hard to read, Brama 2026-12-02) and on the page (`font-title`). **Permanent Marker** letters every button (the brush). Running text is always Archivo. |
| Pills (filled capsules) as buttons | **Replaced** (Brama, 2026-12-02) | Every button is the brush stroke of "Read about me": `Pill`/`BrushLink`/`brushClasses` + `BrushFill` in `kit/Actions.tsx`, tones `primary`, white (secondary), paper (footer links). Toggles show the primary brush only when on. The primary tone is the CTA yellow `--cta` #ffb700, and `--accent` is the same yellow (Brama, 2026-12-03): there is no lime left anywhere, on buttons, the active nav link, the header lines, focus rings or handwritten notes. |
| Header: plain bar, ID/EN text toggle | **Changed** (Brama, 2026-12-02) | Fixed bar that hides on scroll down and returns on scroll up over a wavy dark band with three thin fading lines under it (`SiteNav.tsx`, the lines' gradients are marked `taste-skill-ignore`). Links: Home, Works, Gallery (/playground), Experience. Language is a capsule with flags (`LanguageSwitch.tsx`); English is the default unless the visitor picked Indonesian. |
| JetBrains Mono for eyebrows and print captions | **Dropped** | Monospace is banned and not core. Captions are Archivo, sentence case. |
| Tiny tracked mono eyebrows ("01 · CASE BRIEF") | **Adapted** | `SectionHead`'s `kicker`: accent-yellow Archivo, 16px, sentence case, no index number, inside the heading. |
| Uppercase nav labels on some frames | **Adapted** | Sentence case everywhere, as on the home frame. |
| Every print and shot tilted at its own angle (works list, gallery) | **Adapted** (Brama, 2026-12-02) | Too many angles at once made the home page feel overwhelming. Prints and shots in a list or band rest straight and swing a little only on hover or keyboard focus (`hoverTilt`). A print swings round its fastener (the fastener stays still); every print in the works list hangs on the same red push pin (Brama, 2026-12-03). Single hero objects (the hero note, the letter) keep their tilt. |
| Handwritten "No. 01" corner notes on prints | **Dropped** | Index numbering is banned and the order means nothing. `PhotoPrint`'s `note` prop remains for real notes. |
| Full-bleed hero photo with an index pill and pause button | **Changed** (Brama, 2026-12-03) | The photographs cross-fade inside a wooden picture frame in the middle of the hero (`src/assets/frames/wood-frame.webp`, generated: 1920×1220, 120px moulding, 12:7 opening to match the photographs, which are cropped as in Figma node 92:700; its drop shadow is a paper-world shadow). No index, no pause button: the rotation is automatic every 5 seconds (`hero.interval`) and stops only under reduced motion. The note is taped over the frame's lower-right corner on desktop (the tape always lies within the frame) and sits under it on smaller screens; its text is one paragraph and is the page's `h1`. With a mouse on the painting a torch lights a circle round the pointer and darkens the rest (`.torch` in `index.css`). The tape sits at the middle of the note, and on large screens the note is tucked in (no further than -8% past the frame) so the tape stays over the frame. Clicking the note (`HeroNote.tsx`) peels the tape, flies the note (FLIP) to the middle of the screen, larger, over a dark veil in a native `<dialog>` with a Close button; closing flies it back and presses the tape on again. Instant under reduced motion. The hero sits under the bar (not behind it) and fits whole on a desktop 800px tall. |
| Edge fades on the gallery marquee | **Kept** (Brama, 2026-12-03) | The gallery bands are hidden over the page margin (only the table shows there) and fade in over a wide `--fade` just inside it, on both sides (`.edge-fade`, a mask so the wood shows through). The Playground's shots are dealt to the bands in turn (1st top, 2nd bottom, 3rd top…, `dealBands` in `DesignGallery.tsx`), so a new shot lands on the band that is due; short bands are repeated to stay wider than the screen and both bands move at one pace per shot. Each band is driven by its own loop (`Band`, no CSS animation): it can be dragged, swiped or scrolled sideways on its own, and on release it carries straight on drifting (a throw eases into the drift, no pause). A drag does not follow the gallery link. Bands hold still off screen and while the link has keyboard focus; under reduced motion they never drift but can still be moved by hand. |
| Hand-drawn wave rule in the footer | **Dropped** | No thin rules. Space does the work. |
| Faint street-map behind Career Journey | **Dropped for now** | ~70 decorative vectors that could not be exported from the sandbox, and decorative shapes are banned. Revisit only as a real map of the route. |
| No h1 on the hero (the photo leads) | **Adapted** | The note's first line is the page's `h1`; the inspector's `small-title` WARN is accepted. |
| Flat ground on the home page | **Changed** (Brama, 2026-12-03) | The home page lies on matte charcoal wood: grain that flows sideways around a few knots, with a carved shade on each band, over a fine mottled ground; neutral grey-black, darker than `--ground`'s neighbours, no boards or joints (Brama's references: two dark stock wood images, recreated rather than used, the grain turned horizontal). `.wood` in `index.css`, a seamless generated tile `src/assets/textures/wood-dark.webp` (2048×1024). The letter photograph fades out with an alpha mask (`taste-skill-ignore`) instead of fading to a flat colour, so the wood shows through; it is also a parallax layer (Brama, 2026-12-03): taller than the section, moving at a fraction of the scroll (`useScroll`), the fades and scrim on the still window around it, no movement under reduced motion. Other pages keep the plain `--ground`. |
| Case study detail (Figma 71:941) | **Built** (2026-12-03) | `CaseStudy.tsx` switches to the case-file layout when the frontmatter has `subject` (optional fields `subject`, `duration`, `platform`, `tools`, `outcome`, validated in `schema.ts`). Blocks in `src/components/case/`, used from the .mdx: `CaseFile` (cover), `CaseSection` (chapter; `data-case-section` feeds the sticky `CaseIndex`, shown from 80rem, top level with the first chapter's heading), `GoalCards`, `ProblemCard`, `TapedPrint`, `NoteList`, `MethodChips`, `FlowSheet`, `ClueBoard`, `HmwBoard`, `EffortMatrix`, `SolutionBlock` (+ `ScreenVideo`, always with Pause/Play, poster-only under reduced motion), `Verdict` (`metrics` only when measured, never estimated; else a handwritten `statement`). Chapters: Case brief, The mystery, Evidence & clues, The theory, Resolution, Verdict, each with a slate line carrying its message. Content comes from Brama's old Framer case studies (bramadamuharta.framer.website); their diagrams (system flow, HMW board, impact–effort matrix) are redrawn on paper as components and their stock illustrations dropped. Changes from Figma: no "CASE FILE No. 01", no mono, no placeholder evidence photos, the index's hand circle redrawn inline. The clue board keeps per-card tilts (one object); its red string is measured through the pins, drops down the board's edge between rows, and is left out when cards stack one per row. "Clue n" / "Solves clue n" are cross-references, not index numbering. Red pen colour `--evidence` (#cc3333). |
| Case study cover (Brama, 2026-12-03) | **Changed** | An open kraft folder: the tab with the work's kind (first tag) like the Works folders, just right of the fold; a crease down the middle (flat board when stacked on phones); the case sheet on the left half; the print fills the right half and hangs from the folder's top edge on a paper clip centred on it. The clip is drawn in two layers (`PaperClip` in `CaseFile.tsx`) so it grips the folder's edge: the whole wire behind the board (negative z-index inside the header's `isolate` context, so the outer loop disappears behind the folder below the edge but not behind the page), and the inner loop plus the bend over the print. The first chapter sits closer to the folder than chapters to each other. |
| Case study arrival (Brama, 2026-12-03) | **Added** | Every case page opens under a dark blurred veil; the cover folder fades in filling the screen and shrinks into its place while the veil lifts (about 2s, ease cubic-bezier(0.7,0,0.2,1), scroll locked meanwhile). Only then does everything else (back link, chapters, index, bottom buttons) fade in over 0.5s (`CaseArrivalContext`). The folder sits above the bar only while arriving. Skipped under reduced motion. |
| Case study ending (Brama, 2026-12-03) | **Added** | Two bars side by side: "Back to all case files" (secondary: kraft outline, not filled), which plays the same animation as the Back link at the top, and "Next case" (filled kraft, a plain page change, carries `from: works` so Back still returns to Works). The page is keyed by slug (`CaseStudyPage`), so Next mounts a fresh page at the top. Next offers only other case files with `subject`. |
| Home page (branch `claude/zealous-wright-8h3whr`) | **Replaced** (Brama, 2026-12-17) | The home is one screen: a realistic, interactive solar system in plain three.js (`src/components/universe/`: pure model and scales in `system.ts`, tested; the scene in `scene.ts`, loaded by a dynamic import; shaders in `shaders.ts`). A tilted view from above with glowing orbits, the eight planets at sizes and distances on square-root scales, an asteroid belt, stars and three far galaxies. Drag turns it, wheel or pinch zooms, arrows and +/− from the keyboard; clicking a planet (or its button: each body has a real `<button>` tracked over the canvas) flies the camera to it and shows its name with a Back button, Escape or a click on empty space returns. Planets are scenery: no content on them yet. "Welcome to my universe" rises word by word (it is the `h1` while it stands), then the camera comes down onto the system and the interface rises during the descent; any click, scroll or key skips, and it plays once per visit (`sessionStorage`). Download CV and LinkedIn at the top centre, the navbar at the bottom centre (Home, Exploration → /works, Career → /experience, Contact → /contact, a placeholder for now); the bottom bar is Brama's exception to the house ban on floating nav. Space look, not paper: type **Epilogue** (dealt by tasteskill, direction `type-only-statement`, seed 576427914), palette taken from the subject (`--space`, `--starlight`, `--sunlight`, `--orbit`…), flat round buttons (`.space-button`). Planet maps are Solar System Scope's (CC BY 4.0, credit on the page and in `src/assets/space/CREDITS.md`, converted by `scripts/space-textures.mjs`); phones get the 1k set. Without WebGL the page shows `overview.webp`, a still of the overview, under the same interface. Under reduced motion there is no intro, no orbiting and no camera flights. The deck that stood here before was removed; the paper home components (hero, works list, letter, Career Journey, Design Gallery) are kept but not mounted. |
| Light theme | **Removed** | Figma is dark only. `theme.tsx` is gone; do not reintroduce a toggle. |
| Hand-drawn fasteners (clip, pin, nail and band, tape, binder clip) and brush stroke | **Redrawn** at the Figma sizes: fasteners in `src/assets/fasteners/`, the brush inline in `kit/Actions.tsx` | The Figma exports could not be downloaded from the build sandbox. Replace each fastener file with the Figma export of the same name when available; the brush path is one `d` attribute. |

Every home section keeps the same gap between its title and the first thing seen under it (a pin, a shot): `--head-gap` (56px), each section subtracting the room its first object keeps above itself (Brama, 2026-12-03). Measure title-bottom to pin-top when changing it.

Tokens live in `src/styles/index.css` and are exposed as Tailwind utilities (`bg-ground`,
`text-slate`, `bg-paper`, `font-title`, `font-hand`, `font-marker`…). **Every colour,
shadow and easing curve is a token**, never a raw value in a component: colours and
shadows are named in `:root` (the kraft folders, sticky notes, cork, pin, steel, brush
streaks, `--shadow-float` for real overlays…) and mapped in `@theme`; SVG attributes use
`var(--name)`. JS curves come from `src/lib/motion.ts` (`ease.quint`, `ease.flight`…),
CSS ones from `--ease-<same name>` (`ease-(--ease-quint)`); both page flights, the
works print and the Works folder, use `ease.flight`. `npm run lint:tokens` (part of
`check`) fails on a hex, `rgb()`, `cubic-bezier()` or inline ease array in `src`; a line
that must keep one says why with `token-ignore:`. Two contrast limits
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
exactly the paper devices kept in the table above, plus two for the solar system home
(its row above); do not grow it without adding a row:

```bash
npm run build && npx vite preview --port 4173 & node .claude/skills/design-taste-frontend/scripts/lint.mjs src index.html && node .claude/skills/design-taste-frontend/scripts/inspect.mjs http://127.0.0.1:4173 --allow shadow,gradient,palette-cream,font-count,few-pictures,reduced-hidden
```

Known inspector false positive: `eyebrow` on the Career Journey's last caption above the
"?" slot (the slot is not a heading).

On the solar system home: `few-pictures` (the whole screen is one rendered picture, a
canvas painted with ten photographic planet maps, which the inspector does not count) and
`reduced-hidden` (the planet names are labels that show on hover or keyboard focus, not
an entrance held back by motion). Its accepted WARNs: `no-footage` (the scene itself
moves), `small-title` (the large title is the opening line; once the system is in, the
title steps down to the corner so the planets lead) and `pinned-over-picture` (the
opening line stands over deep space while the system is still far away).

### Playground (`/playground`)

An endless canvas of shots (`src/components/playground/`). One block of equal
4:3 cells, each column staggered, is tiled in every direction (`layout.ts`);
only blocks near the viewport are mounted and panning moves one transformed
layer, so React renders only when the set of blocks changes. The block at the
world origin is the real one (buttons, tab order, focus pans it into view);
every other block is a visual repeat, `aria-hidden` and out of the tab order
but still clickable. The List view is the accessible alternative and the
default under reduced motion, where drag also has no inertia. The floating bottom bar holds two selects that open upward, View (Grid/List)
and Category (All by default), plus the drift's Pause button. The page uses
the shared `SiteNav` (`solid`).

Shots are listed in `src/content/playground.ts` (validated at load) and their
files live in `src/assets/shots/`. The canvas drifts slowly toward the top-left on
its own (paused while dragged, for a moment after, while a shot has keyboard
focus, while a shot is open, and by the Pause button in the bottom bar; never
under reduced motion). There is no opening note or drag hint.

Content that is still missing is listed at the top of `src/content/site.ts` (team photos).
The Design Gallery (not on the home page for now) shows the Playground's shots, so there is one list of shots. Never fill a gap with a placeholder colour block or invented work. The works list holds six items (Brama, 2026-12-03): the two real case studies and four "in progress" notes (`status: 'in-progress'` in `site.ts`), which are honest placeholders, not invented projects; replace them one by one as case studies are written.

Career Journey (`CareerJourney.tsx`, `JourneyPrint.tsx`): the year range sits inside the title, a See all button (to `/experience`) on the right, no "it all started here" note. Each stop's print swings round its pin on hover like the works prints; clicking it pops the pin and flies the print (FLIP) to the middle, growing into a white card (not paper: Brama, 2026-12-03) in a native `<dialog>`: the job's photos taking turns at the top every 3 seconds with previous/next arrows, then the company as the heading, field / period / role as three columns at a glance (stacked on phones), and projects/products in their own block below (two columns, flowing down, since the list may grow), and a Close button; closing flies it back and pins it again. `field`, `projects` and `photos` per stop in `site.ts` are DUMMY for now (the photos are hero photographs via `dummyPhotos`); replace them with Brama's real ones before launch. Gotrade (Senior Product Designer, 2025) is real: its projects and photos are Brama's own Gotrade shots from the Playground. A stop that began and ended in the same year shows one year (`periodOf`).

Opening a work print plays a flight (`src/components/work/CardFlight.tsx`, overlay mounted once in `App`): the pin pops off, the photo zooms to full screen, a quick dip to the ground, then the case study. The case study's own Back link plays it in reverse (dip, home restored at the same scroll, photo shrinks into its print, pin pressed back in); the browser's back button plays nothing, because only the Back link carries `state.returnTo`. Modified clicks and reduced motion skip it. The two real projects link to their case studies (`school-bus-tracker.mdx`, `goldenbird-stock-management.mdx`), written from Brama's old Framer pages (see the case study rows in the table above).

## Rules

1. **Content never goes in components.** A case study is one `.mdx` file in
   `src/content/case-studies/`. If a change would hardcode copy, a project name
   or a metric into a `.tsx` file, it belongs in frontmatter or prose instead.
   Interface words (labels, `aria-label`s, a 404's sentence) are copy too: they
   live in `src/content/site.ts` as `{ en, id }` and are read with `t()`, so a
   page never shows Indonesian to an English visitor or the other way round.
2. **Frontmatter changes go through `src/content/schema.ts`.** Adding a field
   means adding it to `CaseStudyFrontmatter` and validating it in
   `parseCaseStudy`, so a typo fails the build with the file named.
3. **Never pair an eager glob with a lazy glob over the same files.** That is
   what `plugins/case-studies.ts` exists to avoid; it defeats code splitting and
   folds every case study body into the entry chunk. If you need more metadata
   on the index page, extend the virtual module, not the runtime glob. The home
   page carries only itself: Works and the case study page (with every
   case-file block and the `MDXProvider`, which lives in `CaseStudy.tsx`, not in
   `main.tsx`) are lazy routes whose loaders are in `src/lib/pages.ts`; a flight
   calls `preload()` on take-off so the page is in when it lands. Anything only
   a case study needs is imported from the case study side, never from `main.tsx`
   or `App.tsx`.
   Motion's components (`motion.div`, `AnimatePresence`) cost ~24 kB gzip on
   their own, so they stay off the home page: there, animate with `useAnimate` /
   `animate` on a ref, or write a value straight to a style (as `scene.ts`
   moves the camera with `animate`). three.js is the one chunk allowed past
   Vite's size warning: it has its own chunk group and loads with the home's
   dynamic `import('./scene')`; `chunkBudgetPlugin` in `vite.config.ts` warns
   when any other chunk passes 250 kB. Works and the case study may use them;
   they load with those pages. `vite.config.ts` deliberately does not group
   Motion into one chunk (grouping put it all back on the home page).
4. **Every image gets `width` and `height`**, and `loading="lazy"` unless it is
   above the fold. Import images; never write their paths as strings. In a case
   study that means `<Figure>` or `<ImageCompare>` with both sizes, never a
   Markdown `![]()` image: MDX is not typechecked, so
   `src/content/case-studies.test.ts` checks every `.mdx` file instead.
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
10. **Use the shared helpers instead of writing another copy** (each was two or
   three copies once): `src/lib/flip.ts` (`centreOf`, `invert`, `fitScale`) for a
   sheet flying into a dialog, with `dialogFlight` timings from
   `src/lib/motion.ts`; `nextFrame` from `src/lib/frames.ts`; `useDocumentTitle`
   from `src/lib/document-title.ts` for a page's tab title; `useCountUp` from
   `src/lib/count-up.ts` for a number counting up. Derive state while rendering
   rather than copying a prop or setting into state with an effect.

## Before saying a change works

```bash
npm run format && npm run check && npm run build
```

`check` runs the typecheck, Prettier's check, the taste lint and the tests; CI runs the
same command, so a change that passes here passes there. The build must finish
with no Rolldown warnings.

Code style is Prettier's (`.prettierrc.json`: single quotes, 100 columns,
Tailwind classes sorted by `prettier-plugin-tailwindcss`), never by hand. Two
things to know when they meet the taste lint, which reads one line at a time:

- A `taste-skill-ignore` comment counts only on the flagged line itself. If
  Prettier would split a kept paper declaration (a shadow, a ruled gradient,
  a mask) across lines, put `/* prettier-ignore */` above it and keep the
  declaration and its reason on one line, as in `src/styles/index.css`.
- The lint also reads comments: a comment saying "shadow" is flagged like the
  class. Describe what is drawn instead.

`INEFFECTIVE_DYNAMIC_IMPORT` or a chunk-size warning in the build means rule 3
was broken, not that the limit needs raising.

## Deployment

The site is hosted on **Vercel**: pushes to `main` deploy to production, every
other branch gets a preview URL. `vercel.json` rewrites unknown paths to
`index.html`, which is what makes deep links such as `/case/<slug>` work.
The site is served from the domain root, so leave `BASE_PATH` unset (it
defaults to `/`); do not hardcode it.

`.github/workflows/ci.yml` runs `npm run check` (typecheck, format, taste lint,
tests) and the build. It does not deploy.

**Node is 26 (LTS) everywhere**: `.nvmrc` for the local machine (`nvm use`) and
CI (`node-version-file`), and `"engines": { "node": "26.x" }` in `package.json`,
which Vercel builds with. Change all three together, and only to an LTS line.
`plugins/spa-fallback.ts` is kept so the build still works on GitHub Pages or
any host without rewrites; it is harmless on Vercel.
