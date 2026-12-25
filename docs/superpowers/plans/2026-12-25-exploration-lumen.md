# Exploration "Lumen" Implementation Plan

**Goal:** Lumen, the fifth Exploration design (a trading platform, redesigned from Brama's own older page), as a real, animated page in a new tab, with its film and tile in Exploration in place of the older "Lumen Web" shot.

**Design:** Figma "Web Design", node 52:1508 (1440 × 8690), approved by Brama 2026-12-25 ("Lanjut build"): luxurious, formal, dark futuristic, one colour only, #ade6f6, the button colour of the old design. Phones have no frame: laid out in code.

**Architecture:** as the four before it: lazy route, own chunk, `lumen.css` (unit `--u`), own faces (Tenor Sans, Archivo) and words. The thread is **light**: the price comes in as light, a crystal (the logo in real 3D glass) splits it into four markets, and at the end the same crystal is the knob of a switch.

**Execution:** native, in this session. No commit until he asks.

## What moves

1. Opening: the crystal turns out of the dark, the price draws itself into it, four beams open. It leans to the mouse and turns with the scroll; now and then a pulse of light goes through.
2. Markets: a soft light follows the mouse over the panes.
3. **The live thing: the loss line is dragged** (a real range input) and the page and the phone both say what it is in money.
4. Costs grow as beams. Phone and laptop come in. The afternoon in Jakarta runs up to 20.15: markets close and open on the way. The study lights up lesson by lesson.
5. **The switch** at the end is a real switch: the glass turns over to the other side and the light comes on.

## Tested logic

`risk.ts` (money of a price, where the line lies), `clock.ts` (four cities by Jakarta's clock), `light.ts` (the price's walk, easing, pixels).

## Constraints

- Nothing drawn at rest; at most 1.6 million pixels and 60 frames a second. Measure the GPU.
- Without WebGL or under reduced motion: the stills (`light`, `switch-on`, `switch-off`).
- No Pause button in the film. English copy in `src/content/explorations/lumen.ts`; it says it is a design concept and that prices are examples. No dead controls.

## Review focus

- three.js that never arrives: the still shows and the words come in. - The switch pressed twice quickly. - The line dragged with a finger while the page scrolls. - A window made narrow while the crystal is there. - Reduced motion: everything readable, the line and the switch still work.
