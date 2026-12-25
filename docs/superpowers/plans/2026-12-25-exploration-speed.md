# Exploration "SPEED" Implementation Plan

**Goal:** the first Exploration design as a real, animated page in a new tab, with a moving teaser and a button to it in the Exploration popup.

**Design:** Figma "Web Design", node 19:41 (1440 × 7030), approved by Brama 2026-12-25. Phones have no Figma frame: laid out in code.

**Architecture:** a lazy route `/exploration/speed` with its own chunk, styles, fonts and pictures. The page is measured in Figma units (`--u`): 1440 across from 64rem, 390 below. The ribbon is geometry (`ribbon.ts`, tested) drawn by a plain controller (`flight.ts`) off React. The teaser is an mp4 rendered frame by frame from the finished page.

**Execution:** native, in this session (Brama: "Lanjut build"). No commit until he asks.

## Constraints
- Nothing of it loads with Exploration but the tile's picture; the teaser's file only when its popup opens.
- At rest the page draws no frames; 60 a second only while the ribbon or a picture moves. Measure the GPU.
- Reduced motion: everything drawn, nothing travels, no teaser.
- English copy in `src/content/explorations/speed.ts`; it says it is a design concept. No portfolio tokens or faces on this page.

## Tasks
1. **Assets.** `src/assets/explorations/speed/*.webp`, two Zalando Sans woff2 (OFL), `letters.ts` (outlines from Figma).
2. **`ribbon.ts` + test.** `trace(points)`, `outline(samples, a, b)`, `sampleAt(samples, s)`, `reachKeys(samples)`, `reach(keys, samples, y)`.
3. **`layouts.ts` + test.** Points of both flights and the four shots, wide and tall. Every shot starts at the impact; the flights end where the shuttle rests.
4. **`flight.ts`.** `createFlight({ root, layout, reduced, onLand })` → `{ shoot(shot), dispose() }`.
5. **Page.** `routes/exploration/Speed.tsx`, `speed.css`; the shot chosen decides the racket in the next section.
6. **Popup.** `page` and `teaser` on a shot in `playground.ts`; video (no Pause, Brama 2026-12-25), "See the live design" (new tab) in `ShotViewer.tsx`.
7. **Teaser.** `scripts/exploration-teaser.mjs` (frames) and `.swift` (encoding); first frame = the tile's picture.
8. **Verify.** `format`, `check`, `build`; browser at 1440, 1024, 768, 390, 320; keyboard; reduced motion; GPU.

## Review focus
- Resize across the breakpoint in the middle of a flight. - Opening the page scrolled down (reload). - Choosing shots quickly one after another. - Closing the popup while the teaser is loading. - A blocked autoplay: the still picture stays and the button says Play.
