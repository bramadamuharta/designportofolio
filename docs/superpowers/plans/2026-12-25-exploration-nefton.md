# Exploration "Nefton" Implementation Plan

**Goal:** Nefton, the sixth Exploration design (a marketplace of one-off characters, redesigned from Brama's own older page), as a real, animated page in a new tab, with its film and tile in Exploration in place of the older "Nefton" shot.

**Design:** Figma "Web Design", node 52:1789 (1440 × 7920), approved by Brama 2026-12-25 ("Lanjut build"). Charcoal, orange and Poppins are the old design's. Phones have no frame: laid out in code.

**Architecture:** as the five before it: lazy route, own chunk, `nefton.css` (unit `--u`), own face (Poppins) and words. The thread is **the capsule as the letter O, with someone living in it**. No three.js and no canvas: pictures moved by transforms.

**Execution:** native, in this session. No commit until he asks.

## What moves

1. Opening: the three Os open and Rusty, Baron and Wink come up out of them; they lean to the mouse.
2. The shelf: the capsule under the mouse, or chosen, opens and the others close up.
3. **The live thing: three reels** (hair, eyes, mouth) are dragged, stepped or spun; the face they make is the one that stands in the empty O at the end.
4. The auction: a bid lifts your capsule to the top, and Ivo answers until 4.10.
5. The chain links up ring by ring. The tarsier's band opens like an eye and the pupils follow the visitor. The crowd rises.

## Tested logic

`faces.ts` (reels that never end, a spin, 216 faces), `bids.ts` (the next bid, who leads, Ivo's answer, the clock), `eth.ts` (prices and the maker's tenth), `look.ts` (where a pupil goes).

## Constraints

- Nothing drawn at rest. Measure the GPU. Shelf and reels move by transform and clip only.
- Reduced motion: everything stands; reels, bids and shelf still work, without the travel.
- No dead controls: search opens the capsule it finds, "Connect wallet" puts in an example wallet. Nothing touches a real wallet.
- English copy in `src/content/explorations/nefton.ts`; it says it is a design concept and its people and prices are invented.

## Review focus

- A reel stepped while it still spins. - A reel dragged on a phone while the page scrolls. - A bid under the next one, or no number. - Ivo's answer arriving after the page is left. - The eyes on a screen without a mouse.
