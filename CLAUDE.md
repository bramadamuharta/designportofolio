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
| Four faces: Archivo, Patrick Hand, Caveat, Permanent Marker (inspector: font-count) | **Kept** | Archivo is the text face and Patrick Hand the title face; Caveat and Permanent Marker only ever appear *on paper* as the writer's hand and marker. Never use them for page text. |
| JetBrains Mono for eyebrows and print captions | **Dropped** | Monospace is banned and not core. Captions are Archivo, sentence case. |
| Tiny tracked mono eyebrows ("01 · CASE BRIEF") | **Adapted** | `SectionHead`'s `kicker`: lime Archivo, 16px, sentence case, no index number, inside the heading. |
| Uppercase nav labels on some frames | **Adapted** | Sentence case everywhere, as on the home frame. |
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

Run the gate on the production build, never the dev server:

```bash
npm run build && npx vite preview --port 4173 & node .claude/skills/design-taste-frontend/scripts/lint.mjs src index.html && node .claude/skills/design-taste-frontend/scripts/inspect.mjs http://127.0.0.1:4173
```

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
8. **Never screenshot this page with `fullPage: true`.** That resizes the
   viewport at capture time, which restarts the CSS entrance animations and
   photographs the name lockup mid-rise, so it comes out blank. Size the
   viewport to the page height first, then capture. The page itself is fine;
   only the screenshot lies.
9. **The name lockup is sized by measurement**, not by `clamp()`
   (`src/components/FittedName.tsx`). Do not replace it with a guessed size:
   the line is meant to land exactly on the margin at every width.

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
