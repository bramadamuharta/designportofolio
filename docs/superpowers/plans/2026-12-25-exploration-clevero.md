# Exploration "Clevero" Implementation Plan

**Goal:** Clevero, the fourth Exploration design (an online course site), as a real, animated page in a new tab, with its film and tile in Exploration.

**Design:** Figma "Web Design", node 43:705 (1440 × 10660), approved by Brama 2026-12-25 ("Lanjut build"). Phones have no frame: laid out in code.

**Architecture:** as the three before it: lazy route, own chunk, `clevero.css` (unit `--u`), own face (Lexend) and words. The thread through the page is **one pencil that really draws**: its line on the first screen, the cup in the lesson, the path to a portfolio.

**Execution:** native, in this session. No commit until he asks.

## What moves

1. Opening: stars and planets swing onto their orbits and go on slowly; the pencil draws its line; the students come up in their cards.
2. The three cards open the catalogue on their own field. The filters work; each field has a course in front.
3. **The live thing: a free lesson.** The player draws the cup, stops at the handle and waits: the visitor drags the pencil round it (or presses play), then it is coloured. The bar can be dragged, the three stages below are buttons.
4. The path is drawn by scrolling, each month appearing as the pencil gets there.
5. Teachers step up; the bag hangs and swings; the laptop opens; the icons draw themselves; the to-do app works.
6. The cap is thrown; the students stand up behind the name.

## Tested logic

- `orbits.ts`: `angleAt(start, speed, ms)`, `pointAt(radius, angle)`.
- `drawing.ts`: `drawnAt(s)`, `clock(s)`, `follow(points, done, x, y)`, `nextStop(s)`.
- `shelf.ts`: `shelfFor(field)`; every course has a teacher and belongs to its field.
- `tasks.ts`: `toggle`, `add`: never more than five tasks.
- `scrolled.ts`: `drawnBy(top, height, screen)`.

## Constraints

- At most 30 frames a second at rest, none where nothing is in view. Measure the GPU.
- No Pause button in the film. English copy in `src/content/explorations/clevero.ts`; it says that it is a design concept.
- No dead controls: "Log in" is left out, every "Start free" leads to the lesson that is really there.

## Review focus

- Letting go of the pencil half way; dragging with a finger while the page scrolls; seeking past the stop. - The player left while playing. - Changing the filter quickly. - Adding tasks when none is done. - Reduced motion: everything drawn, the lesson moves only by hand.
