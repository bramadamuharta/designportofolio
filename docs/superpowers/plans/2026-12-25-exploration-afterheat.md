# Exploration "AFTERHEAT" Implementation Plan

**Goal:** Afterheat, the third Exploration design (a design studio seen through a heat camera), as a real, animated page in a new tab, with its film and tile in Exploration.

**Design:** Figma "Web Design", node 35:295 (1440 × 11869), approved by Brama 2026-12-25 ("Lanjut build"). Phones have no frame: laid out in code.

**Architecture:** as SPEED and Kedai Minggu: lazy route, own chunk, `afterheat.css` (unit `--u`), own faces (Anton, Host Grotesk) and words. **Its pictures are heat, not colour**: grey files whose value is the temperature, coloured in the browser by one ramp (`ramp.ts`). So a touch really warms a picture. One WebGL2 canvas off the page draws every glass and is copied onto it (`stove.ts`); the visitor's warmth is a small grid that spreads and cools (`field.ts`). Without WebGL or under reduced motion a coloured still stands there instead.

**Execution:** native, in this session. No commit until he asks.

## What moves

1. Opening: the hand presses on the cold glass, hottest parts first; the headline warms toward it.
2. Every picture keeps the visitor's warmth for a moment, then cools.
3. The studio: footprints appear one after another, out through the door.
4. Titles arrive hot and cool down to their colour. Links and buttons cool slowly after the pointer leaves.
5. Posters warm up as they come in; the archive opens in place.
6. What we do: five services; choosing one cools the picture and warms the next.
7. Contact: hold the button and the cold hand warms up (a click or a key does it too); fully warm, GOING COLD. becomes STILL WARM.
8. The name at the end is warm where the pointer is.

## Tested logic

- `ramp.ts`: `rampAt(t): [r, g, b]`, the stops of the Figma pictures; cold is the page's ground.
- `field.ts`: `makeField(cols, rows)`, `touch(field, x, y, radius, heat)`, `cool(field, ms): number` (what is left of the hottest cell; 0 when it has gone cold).
- `steps.ts`: `stepsAt(ms): number[]`, how much each footprint is still hidden.

## Constraints

- At rest no frames at all; 60 a second while something is touched, 30 while it cools. Measure the GPU.
- At most two million pixels in a glass.
- No Pause button in the film. English copy in `src/content/explorations/afterheat.ts`; it says that it is a design concept.

## Review focus

- Letting go of the hold half way, holding with the keyboard, a plain click. - Changing service quickly. - Resizing with a glass warm. - Touch: scrolling must not be blocked by a glass. - A lost WebGL context.
