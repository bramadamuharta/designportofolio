# Works deck Implementation Plan

**Goal:** The Works page moves into the universe: large glass cards in a receding deck (List) or two columns (Grid), with a View and a Platform filter above the navbar.

**Brief (Brama, 2026-12-17):** scroll like dylanblaty.com (the next card rises from below to the front, the earlier ones step up and back, smaller); glass cards in the manner of his AetherFlow image; each card has thumbnail, name, company, year, platform and a short summary with the impact (measured numbers where they exist, words otherwise); the content animates in when a card arrives; the ground is still space; View: list (that scroll) or grid (two columns); Platform: mobile app or web.

**Decisions**
- Native scrolling drives the deck (a tall section, a sticky stage), so keyboard, touch, scrollbar and restoring the place all keep working. The page settles on a card when scrolling stops.
- Behind the front card stand the ones already passed, then the end of the list, so the deck looks full from the start.
- The list is a ring without an end in either direction (Brama, later the same day); the scroll goes back to the middle by whole rounds at rest.
- No 3D scene here: a still of the same sky plus a few canvas stars that stream only while the page moves. At rest nothing is drawn.
- View and platform live in the URL (`?view=grid&platform=web`), so Back and shared links keep them.
- Works still being written keep their honest note; a planet not yet visited stands in for the picture.
- Opening a case uses the photo flight (`CardFlight.tsx`), which replaces the kraft folder's.
- Reduced motion: List is a plain column of the same cards, no deck, no streaming stars.

**Files:** `src/components/works/stack.ts` (+ test; pure: where each card stands, where scrolling settles, reading the URL), `WorkCard.tsx`, `Deck.tsx`, `WorksGrid.tsx`, `FilterBar.tsx`, `SpaceBackdrop.tsx`; `src/routes/Works.tsx`; `site.ts` (company, impact, results); `index.css` (`.work-*`); `scripts/space-overview.mjs` (sky and planet stills).

**Review focus:** one card left after filtering; the last card reachable and settled on; a click on a card behind brings it forward instead of opening it; tabbing to a card brings it forward; phone landscape height; Back from a case returns to the same view, filter and card.
