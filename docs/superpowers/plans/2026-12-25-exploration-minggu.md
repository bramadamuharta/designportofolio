# Exploration "MINGGU" Implementation Plan

**Goal:** Kedai Minggu, the second Exploration design, as a real, animated page in a new tab, with its film and tile in Exploration.

**Design:** Figma "Web Design", node 27:30 (1440 × 8120), approved by Brama 2026-12-25 ("Lanjut build"). Phones have no frame: laid out in code.

**Architecture:** as SPEED: lazy route, own chunk, styles (`minggu.css`, unit `--u`), faces and pictures. Lights and lids are baked into pictures, so nothing on the page blends or blurs live. Logic in plain modules: `sheets.ts`, `order.ts`, `light.ts` (tested).

**Execution:** native, in this session. No commit until he asks.

## What moves
1. Opening: the letters drop in, Oyen comes up from under the table (peeks first), the swash is drawn. He blinks; petting him gets an answer.
2. Calendar: every sheet torn off (button, click or a pull) shows another Sunday with its own thing to eat. Never ends.
3. Table labels write themselves; the menu can be ticked, the button counts.
4. The room: the day sweeps in from the right; an hour chosen opens to the whole room in that light.
5. Oyen drops onto his own name, which gives under him; he breathes, and purrs when petted.
6. The house: its lights come on, the sign is painted.

## Constraints
- No Pause button in the film. Reduced motion: all drawn, nothing travels, everything still works.
- At rest next to no frames; measure the GPU.
- English copy in `src/content/explorations/minggu.ts`; says it is a design concept.

## Review focus
- Tearing sheets quickly. - Month and year ends on the calendar. - Resizing over the breakpoint with an hour open. - Touch: scrolling must not tear a sheet. - Pressing Oyen while he is still coming up.
