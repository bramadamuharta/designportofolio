# Exploration "Redline" Implementation Plan

**Goal:** Redline, the seventh Exploration design (a car showroom, one section only, five cars), as a real, animated page in a new tab, with its film and tile in Exploration.

**Design:** Figma "Web Design", node 61:2101 and the six frames beside it, approved by Brama 2026-12-25 ("Lanjut bangun"). Only the Mazda has a phone frame; the other four follow it.

**Brama's words:** no 360 turning; "cuman butuh bisa ganti mobil aja sama mobil masuk sampai standby di tengah trus keluar pas di geser".

**Architecture:** as the six before it: lazy route, own chunk, `redline.css` (unit `--u`), own face (Encode Sans Expanded) and words. No three.js and no canvas: pictures moved by transforms. One number, the place on the road (`pos`), moves everything: the rooms, the cars over them, the wheels, the words.

## What moves

1. Opening: the strip of light comes on over a dark room, the Mazda drives in from the left, brakes and blinks its lights; the words rise.
2. Changing, after the film Brama gave: the car drives out to the right and its name sinks into the floor; the next room wipes over the last, its edge upright on the wall and at a slant on the floor; its car comes in behind that edge and rolls to a stand; then the room lights up, the letters come up out of the floor one after another, the maker's sign turns to the front above them, and the facts follow line by line. Backwards the other way round. By dragging, a swipe on a trackpad, the arrows, the arrow keys or the gear lever.
3. The wheels really turn: each rim is laid flat into a disc once (`scripts/redline-wheels.mjs`) and turned under the slant it has in the picture.

## Tested logic

`road.ts` (which car stands in which slot, where a drag settles), `show.ts` (the edge between rooms, letters, sign, words, lights), `swipe.ts` (one car per swipe of a trackpad).

## Constraints

- Nothing drawn at rest. Transforms and opacity only. Measure the GPU.
- Reduced motion: cars change without the drive. Every control a real button, with the car's name.
- English copy in `src/content/explorations/redline.ts`; it says it is a design concept.

## Review focus

- A press while a car is still coming in; a gear pressed while going the other way. - A drag let go half way. - Low laptop screens, phones, a phone on its side. - The white header over the Urus's yellow room.
