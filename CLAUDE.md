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
   order, the Exploration globe, the Works deck, frontmatter validation,
   `periodOf`. Follow `test-driven-development` for any new or changed logic:
   keep it in a plain `.ts` module beside its component (as `stack.ts` is for
   `Deck.tsx`) so it can be tested without React, and expect literal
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
| Header: plain bar, ID/EN text toggle | **Changed** (Brama, 2026-12-02) | Fixed bar that hides on scroll down and returns on scroll up over a wavy dark band with three thin fading lines under it (`SiteNav.tsx`, the lines' gradients are marked `taste-skill-ignore`). Links, the same on every page, the home's capsule included (`nav` in `site.ts`; Brama, 2026-12-17): Home, Works, Exploration (/exploration), About Me (/about). `/experience` and `/contact` still exist but are not in the bar. The language follows the visitor's device (`languageFor` in `src/lib/language.ts`, tested; Brama, 2026-12-23): Indonesian when that comes first in its list, English otherwise. There is no language switch anywhere, do not add one; the case studies' prose is English only, so its `<article>` carries `lang="en"`. |
| JetBrains Mono for eyebrows and print captions | **Dropped** | Monospace is banned and not core. Captions are Archivo, sentence case. |
| Tiny tracked mono eyebrows ("01 · CASE BRIEF") | **Adapted** | `SectionHead`'s `kicker`: accent-yellow Archivo, 16px, sentence case, no index number, inside the heading. |
| Uppercase nav labels on some frames | **Adapted** | Sentence case everywhere, as on the home frame. |
| Every print and shot tilted at its own angle (works list, gallery) | **Adapted** (Brama, 2026-12-02) | Too many angles at once made the home page feel overwhelming. Prints and shots in a list or band rest straight and swing a little only on hover or keyboard focus (`hoverTilt`). A print swings round its fastener (the fastener stays still); every print in the works list hangs on the same red push pin (Brama, 2026-12-03). Single hero objects (the hero note, the letter) keep their tilt. |
| Handwritten "No. 01" corner notes on prints | **Dropped** | Index numbering is banned and the order means nothing. `PhotoPrint`'s `note` prop remains for real notes. |
| The paper home (hero in a wooden frame, works list, letter, Career Journey, Design Gallery) | **Deleted** (Brama, 2026-12-23) | The solar system replaced it and nothing mounted it any more. `src/components/home/` and `wood-frame.webp` are gone; the last commit that has them, with their decisions in this file, is `4f0d27f`. |
| Hand-drawn wave rule in the footer | **Dropped** | No thin rules. Space does the work. |
| Flat ground on the home page | **Changed** (Brama, 2026-12-03) | The home page lies on matte charcoal wood: grain that flows sideways around a few knots, with a carved shade on each band, over a fine mottled ground; neutral grey-black, darker than `--ground`'s neighbours, no boards or joints (Brama's references: two dark stock wood images, recreated rather than used, the grain turned horizontal). `.wood` in `index.css`, a seamless generated tile `src/assets/textures/wood-dark.webp` (2048×1024). The letter photograph fades out with an alpha mask (`taste-skill-ignore`) instead of fading to a flat colour, so the wood shows through; it is also a parallax layer (Brama, 2026-12-03): taller than the section, moving at a fraction of the scroll (`useScroll`), the fades and scrim on the still window around it, no movement under reduced motion. Other pages keep the plain `--ground`. |
| Case study detail (Figma 71:941) | **Built** (2026-12-03) | `CaseStudy.tsx` switches to the case-file layout when the frontmatter has `subject` (optional fields `subject`, `duration`, `platform`, `tools`, `outcome`, validated in `schema.ts`). Blocks in `src/components/case/`, used from the .mdx: `CaseFile` (cover), `CaseSection` (chapter; `data-case-section` feeds the `FlightPath` and the planets behind), `GoalCards`, `ProblemCard`, `TapedPrint`, `NoteList`, `MethodChips`, `FlowSheet`, `ClueBoard`, `HmwBoard`, `EffortMatrix`, `SolutionBlock` (+ `ScreenVideo`, always with Pause/Play, poster-only under reduced motion), `Verdict` (`metrics` only when measured, never estimated; else a `statement`). Chapters: see the universe row below. Content comes from Brama's old Framer case studies (bramadamuharta.framer.website); their diagrams (system flow, HMW board, impact–effort matrix) are redrawn as components and their stock illustrations dropped. Changes from Figma: no "CASE FILE No. 01", no mono, no placeholder evidence photos. "Clue n" / "Solves clue n" are cross-references, not index numbering. |
| Case study in the universe (Brama, 2026-12-18, twice) | **Changed** | The case pages left the paper world for the universe, and the first try was sent back: it only swapped the paper for glass (pins and string were still there, "case" and "index" still in the words, the widths uneven, no feeling of space). Now: **every chapter is a planet passed on the way out**, Earth to Neptune in the order of `OUTWARD` (Background, Problem, Research, Strategy, Solution, Impact/Outcome): the planet behind the page stops beside its own chapter (no planet names in the words: Brama, 2026-12-18) (`stopsAt` on `SpaceBackdrop`, `stop` in `routePlace`), always on the right (`OUTWARD_RIGHT`), because the left holds the **flight path** (`FlightPath.tsx`, from 80rem): a small planet per chapter, drawn from the planet's own map (`.flight-planet`), joined by short stretches of line that stop clear of every planet, the chapter being read larger with a ring of sunlight, those passed lit, those ahead quieter. Everything reads down **one centred column** (`.case-column`, 56rem): headings, lines and paragraphs centred (paragraphs at most 44rem), the cover stacked (title, what changed, the facts, one column of them on phones, the picture), each solution one pane (its words, then its screens), the problem's picture inside the question's pane. Every block is the column's width, one gap apart (`.case-body`). A picture inside a pane has no edge of its own (`.glass-pane .glass-window`): one edge per pane, never two. The HMW board has rules under its questions and between one person and the next (`.hmw-rule`, Brama asked for them, 2026-12-18): without them nobody could tell whose ideas were whose. Blocks are panes of glass (`.glass-pane`, shared with About), pictures windows (`.glass-window`), ideas tiles (`.glass-tile`), the flow outlined like the orbits (`.flow-box`). **No paper words or things out here**: no pins, string, tape, clip, kraft, cork, sticky notes, tilts, stamps or handwriting; no "case", "index", "clue", "evidence", "mystery", "verdict" or "exhibit" in what the visitor reads (findings are "Insight n"; the end says All works / Next work). Display lines are Big Shoulders, text Epilogue. |
| School Bus Tracker told its own way (Brama, 2026-12-23) | **Changed** | The two case studies had the same six chapters block for block, though their problems have nothing in common; now each gets a structure of its own. School Bus Tracker is **one school day**: Before (sixty questions a day, `Relay`: news stops at the LO), Parents (`Findings`: what we learned, what it changed), One day (`Day`), Hard calls (`HardCall`, `InAndOut`), Result (`FadingStars`, `Results`). Its critique, sources and open questions are in `docs/superpowers/specs/2026-12-23-school-bus-case-study-design.md`. It is **set from the left** (`start` on `CaseFile` and `CaseSection`, `.case-start`, `.case-prose`), five chapters, so Neptune stays away (`stop: null` in `routePlace`); glass only for the cover, the findings and the hard calls. **`Day`**: the hours go by on the left while one large phone stays in the middle of the screen on the right, clear of the navbar, and goes on to what the app says at the hour being read (`momentAt` in `moment.ts`); without the room (under 48rem wide or 36rem tall) each hour carries its own phone. **The phone is a prototype, not a recording** (Brama, 2026-12-23: the recordings with their background cut away looked poor): `components/case/tracker/` is his app rebuilt screen by screen in its own points (414 × 896, Ubuntu, its own colours in `tracker.css`), playing scenes that are only data (`scenes.ts`, tested); its words are in `content/school-bus-app.ts`, where six slips of the recordings are put right; the map is ours (`scripts/tracker-map.mjs`). **It must match his recordings, not improve on them** (Brama, 2026-12-23: a first version had changed the micro-interactions and the look): an iPhone 11 with its notch, every move 300 ms ease-in-out as he made it (a deeper screen slides over one that stands still and off it again, `wayTo`; sheets rise and, once submitted, dissolve; notices fade in place; the map, steps and sheet of a trip move together), a grey finger gliding between presses with a ring at each. His pictures were only 240 pixels wide, so they were made again with Figma's image generator (cut-outs in `app/source`, put together by `scripts/tracker-pictures.mjs`; the originals are on the page "School Bus Tracker app pictures" of the Figma file), the faces and small signs drawn as SVG; the photograph inside the bus is his own and only a sharper source would improve it. It is one picture to a screen reader (`role="img"`), nothing in it takes focus. The recordings (`.mp4`) stay in the folder as the source. The HMW board, the matrix and the as-is flow are gone from it: they named none of the features built. **Every figure keeps to its source** (Brama's Framer page, his CV): "questions", not "calls"; three hours "as the LOs reported it", not per LO. The universe row above on one centred column and six chapters now holds for neither case study. |
| Goldenbird Stock Management told by place (Brama, 2026-12-23) | **Changed** | The second case study with a structure of its own: **one batch of six cars, from the main parking to a terminal**. Before (`Road` with the news on a dashed line of its own, `Places`), On the ground (`Findings`), One batch (`Haul`), Hard calls (`HardCall`, `under` for a tablet as wide as the pane), Result (`HandOffs`, a real table, its rows stacked on phones). Set from the left with five chapters, as School Bus. Critique, sources and Brama's answers: `docs/superpowers/specs/2026-12-23-goldenbird-case-study-design.md`. **`Haul`**: the road, the steps and the device stay on screen while the words go by beside them **with the page itself**; everything else follows the scroll (`steps.ts`): the cars drive, at the main parking a tablet stands on the left, at the terminal a phone comes in from the right, and a bar per step fills (real buttons, `.haul-steps`). The first version held still and changed all at once, so scrolling felt stuck (Brama, 2026-12-24): **every bit of scroll must move something**, and nothing may hold still for a stretch again. Under 64rem wide or 40rem tall, or under reduced motion, each step carries its own road and device. **The tablet and phones are his app rebuilt** from his recordings in `components/case/stock/` (scenes as data in `scenes.ts`, tested; words and example data in `content/goldenbird-app.ts`), to the same rule as School Bus: match, do not improve. The tablet is a wide screen with small type, so it leans in to the part in use (`look`; `closeUp` on a small frame). The recordings did not agree with each other, so the example data is one story: Terminal 2, four Innova and two Camry, 37 cars becoming 31. **No result is claimed**: the system is in use at the airport, but Brama left before he could test or measure it, and the page says so. These blocks are imported by the `.mdx` itself, so School Bus never loads them. |
| The same six names in every case study (Brama, 2026-12-23) | **Added** | Brama asked that a reader can always find the problem, the insight, the strategy, the obstacles, what he learned and the conclusion. So both case studies have the same six chapters **by name** (Problem, Insight, Strategy, Obstacles, Solution, Result; Result ends with What I learned and Conclusion), while titles, blocks and the way each is told stay its own (the two rows above, whose chapter names these replace; with six chapters Neptune passes again). The name stands in sunlight inside the chapter's heading (`kicker` in `CaseSection`, `start` only) as well as in the flight path, which phones don't have. New blocks in `Story.tsx`: `Methods` and `Findings` (Insight: how it was found out and why that way, then every finding), `Decisions` (Strategy: each one sentence, "Given A and B, I decided to…"), `Weighed` (School Bus only: the ideas compared by impact and effort, each with why it was taken or left). Brama asked for this chain, method, finding, decision with its reason (2026-12-23): never cut it to a summary again, `Obstacle` (was `HardCall`: what got in the way, what I did, what it took), `Ending`. **An obstacle is something met while working out the solution**, which is why that chapter comes before Solution, and it must come from his research, never be made up: MyBB missing on six phones in ten and the shared personal data (School Bus); requests that can't be met and batches that hide their drivers (Goldenbird). Goldenbird's "What I learned" is settled (Brama, 2026-12-23): do not reword it. |
| Gotrade Account Approval told by comparison (Brama, 2026-12-23) | **Added** | The third case study, and the first of three for Gotrade (then Options Trading, then Referral, one at a time). The same question, "Which of these two can buy a stock?", is asked with the old screens in Problem and again with his in Solution (`Guess` in `components/case/gotrade/`: two phones side by side at every width, real buttons, "Just tell me" for whoever won't guess; `told` shows the answers). Under it a **motion graphic** (`Journey`, Brama, 2026-12-24: it plays by itself, nobody should have to press through the states; it replaced four buttons): signed up, checked, approved, deposit, trading, then "But what if the answer is no?", rejected and refunded, with the three steps, his screens and the message of each coming forward. Its moments are data (`moments.ts`, tested), its words are in the `.mdx`; built in code, not a video; Pause always there; under reduced motion every moment stands still in a list. Approval comes before the deposit in his design, so the refund is only for whoever "already sent money", and those old homes ("Ready to go trade?") stay behind a veil. The refund was released (Brama, 2026-12-24). **The phone shows pictures, not a rebuild**: the app is set in Circular Std, a commercial typeface this site has no licence to serve, so his Figma screens are exported at 3x into `source/` and cut by `scripts/gotrade-pictures.mjs`; never redraw them in another face. In `Guess` only the waiting home moves (`scenes.ts`, tested): it scrolls to six cards that slide by, 4 s each and 0.3 s ease-out, as in Figma; the dark clock on white after the scroll is ours. **Not his, never claim them**: the version that was live first, its three steps, "about 10 minutes", the message for delays and the re-upload screen. Green means "can trade", not "approved". **No result is claimed**: released, but he left before seeing what changed. Page words: account approval (not KYC), the US broker Gotrade works with (never by name), customer support; no regulator named. `Methods` and `Obstacle` now also stand with a single method and with no picture. |
| Gotrade Options Trading told by learning to read (Brama, 2026-12-24) | **Added** | The fourth case study, the second of three for Gotrade. The options table nobody can read at first is read a piece at a time, until **one number is one sentence**: "Pay $9,590 today for the right to buy 100 Booking shares at $5,385 each, until 16 January 2026." It stands with its blanks empty beside the table in Problem (`Unread`), fills itself in Insight (`ReadIt`: each piece comes forward out of the phone, `places` and `reading` in `reading.ts`, tested), and in Solution its pieces are found in Basic and in Advanced at once (`TwoWays`). The four order words are a table (`FourWords`). Solution ends with **the whole way to an order in both modes** (`OrderFlow`, Brama, 2026-12-24: from start to bought; `flows.ts`, tested): a finger presses, the next screen comes in, the step is lit beside it, Basic's phone on the left and Advanced's on the right. All of it plays by itself with Pause, and stands still step by step under reduced motion. Pictures, not a rebuild, for the reason in the row above (`scripts/gotrade-options-pictures.mjs`; what both scripts share is in `gotrade-parts.mjs`). **Never claim**: the two modes as his idea (Gotrade had them), research with users, the names of other apps, a most of four contracts, any result (released, he left before). The last three screens of Basic's order were drawn in December 2026 and the page says so (`note`): never tell what is on them as his decision, and never show the other "New - …" screens of his Figma file. Call, put, strike, bid and ask are explained where they come up; no ITM, OTM, premium, leg or covered call. |
| Gotrade Referral told by curiosity (Brama, 2026-12-24) | **Added** | The fifth case study, the last of three for Gotrade. **The same reward twice**: in Problem as a plain line, "You received $20 in free stock.", beside a closed "?" card (`SameReward`); the card opens only in Solution. What is in it (Nike) is **named nowhere before that**, in no alt text or label either. Solution (`Show`, `Bonus`, `TwoScreens` in `components/case/referral/`): the new reward opening, the page to share from, the bonuses at 5, 10 and 20 friends, the friends still pending, then the influencer's page. The three motions are **films** (`films.ts`, data, tested): layers cut from his own pictures, moved with the Web Animations API by `Reel`, all ending together so that they pause and start as one; they play by themselves with Pause, and stand on their last frame under reduced motion. The first two are Brama's own animations, approved from a sample (2026-12-24); the wallet stood still in his design and the page says its movement was made later. Pictures, not a rebuild, as above (`scripts/gotrade-referral-pictures.mjs`, which also writes `layers.json`). The example numbers were put right on copies in Figma (section "Case study Referral (salinan 2026-12-24)") so that every screen tells one story: export from those, never from the originals. **Never claim**: that anyone took the cash out (a risk seen before it was built), the random stock as his idea (it was the request), how the stock is picked, why 5, 10 and 20, how an influencer's share is worked out, an earlier design, any result. The phone itself (`Handset` in `components/case/gotrade/`) is shared with Options. |
| Plain words in the case studies (Brama, 2026-12-23) | **Added** | A friend of his got lost in the terms, so a case study is written for someone who knows neither the company nor design. Each opens by saying what the service is. **No internal names**: Bluebird's staff (not LO or Liaison Officer), Bluebird's app (MyBB named once), the main parking lot (not PDCT), a holding area (not Sayap; both names are given once, in `Places`, because the screens show them; the road's names are `roadStops` in `goldenbird-app.ts`). No "How might we", impact and effort, batch, stock, queue or hand-off; a term that has to stay (Net Promoter Score) says what it means. Plainer, never shorter: every method, finding, decision and reason stays. |
| Case study cover (Brama, 2026-12-03, 2026-12-18) | **Changed** | One pane of glass: the title as the page's `h1` and the file's facts on the left, the outcome in sunlight under them, the cover picture in a window of glass on the right (stacked on phones). It was an open kraft folder with the print on a paper clip. The first chapter sits closer to the cover than chapters to each other. |
| Case study arrival (Brama, 2026-12-03) | **Added** | Every case page opens under a dark blurred veil; the cover fades in filling the screen and shrinks into its place while the veil lifts (about 2s, ease cubic-bezier(0.7,0,0.2,1), scroll locked meanwhile). Only then does everything else (back link, chapters, flight path, bottom buttons) fade in over 0.5s (`CaseArrivalContext`). The cover sits above everything only while arriving. Skipped under reduced motion. |
| Case study ending (Brama, 2026-12-03) | **Added** | Two panes of glass side by side: "Back to all case files" (secondary: the plain dark pane), which plays the same animation as the Back link at the top, and "Next case" (the lighter pane with a lit edge, a plain page change, carries `from: works` so Back still returns to Works). The page is keyed by slug (`CaseStudyPage`), so Next mounts a fresh page at the top. Next offers only other case files with `subject`. |
| Home page (branch `claude/zealous-wright-8h3whr`) | **Replaced** (Brama, 2026-12-17, twice) | The home is one screen: a realistic, interactive solar system in plain three.js (`src/components/universe/`), loaded by a dynamic import. On it: two buttons at the top (Download CV, LinkedIn), the system, the navbar at the bottom (Home, Works → /works, Exploration → /exploration, About Me → /about), and at the lower left who this is (`.space-hello`, its greeting the page's `h1`), which fades out while the visitor drags or zooms (`onMoving` in `scene.ts`) or looks at a planet, and comes back after. Nothing else: no wordmark or credit. On a phone the words stand under Earth, so `arrivalPose` puts Earth higher there. **Opening**: "Welcome to my universe" rises word by word, then a Start exploring button; pressing it warps the camera through the stars for 4.8s, slowing onto the arrival (a click or key cuts it short; it plays only when the site is opened or refreshed on Home, never when coming to Home from another page, whether or not it was pressed: `opened` in `Universe.tsx`). **Arrival**: low over the plane of the orbits, the Sun at the top centre with its star of rays, Earth large in front on the right, the others small in the distance. It is worked back from where Earth should stand on screen (`arrivalPose` in `camera.ts`), so it holds on any shape of screen; the Sun is held high by a lens shift, not by aiming off it. Near Earth the camera rides along with it (`rideShare`), or Earth would drift out of the picture. After it, drag, wheel, pinch, arrows and +/− are free (a trackpad as everywhere, Brama 2026-12-18: two fingers swiped turn the system like a drag, pinched zoom it, a mouse's wheel zooms; `wheel.ts`); clicking a planet (or its button: every body has a real `<button>`, also when out of the picture) flies to it, Back, Escape or empty space returns. Planets are scenery: no content on them yet. **Orbits are perfect circles in one plane**, thin grey lines (`--orbit`), and everything turns slowly (Earth: 15 minutes a round). Pure, tested numbers: `system.ts` (sizes, distances, orbits), `camera.ts` (pose, warp, quality). Drawn by `scene.ts` from `sky.ts`, `bodies.ts`, `dust.ts` and the GLSL in `shaders.ts`, in linear half-float light through `UnrealBloomPass`; a value over 1 glows. Light on the planets is bent for the eye (`lightOn`): do not "correct" it, a backlit Earth would be a black disc. Planet maps are Solar System Scope's (CC BY 4.0, converted by `scripts/space-textures.mjs`): **the credit must stay on /about**, the page the home links to (`mapCredit` in `site.ts`, in the About page's closing line; /contact leads there). **It must not heat a laptop** (Brama, 2026-12-17): at most two million pixels a frame (`startRatio`), half-size bloom, and 60 frames a second only while something moves for the visitor (warp, flight, drag, zoom), 30 at rest, 10 behind another window (`frameGap`); measure the GPU before adding to the scene. Phones also get the 1k maps and fewer stars, grains and rocks; sharpness drops by itself when frames are slow (`nextQuality`). **The Sun is a golden face, not a white lamp**: it was too glaring, so keep its heat, glare and the bloom low. A trackpad pinch anywhere on the page zooms the system, never the page itself (which slid the buttons and navbar out of the window): see the wheel listener in `Universe.tsx`. Without WebGL the page shows `overview.webp` (`overview-tall.webp` upright): rerun `scripts/space-overview.mjs` whenever the arrival changes. Under reduced motion there is no intro, warp, orbiting or flights: the page opens on the arrival, still. |
| Works page (Figma "Works", kraft folders) | **Replaced** (Brama, 2026-12-17) | `/works` is out in the universe too: large glass cards (`src/components/works/`) with the name, company, year, platform, a short summary of what changed and, only where they were measured, results on the picture (`impact`, `results` in `site.ts`; never estimated). The whole card is the link; there is no "Open case" button on it (Brama, 2026-12-24: anyone knows a card can be clicked), do not add one. Two views, after dylanblaty.com's scroll: **List**, one large card with only a narrow edge of the ones before it above and the ones to come below (Brama, 2026-12-17): scrolling on, the two part, change places half way and close again (`poseAt` in `stack.ts`); it opens with the card in front alone, then the ones behind slide out from under it, up and down (`entranceAt`; turning the whole deck felt rushed, Brama 2026-12-18), and **Grid**, two columns. A card is layered: a lit rim, clear glass with the picture's colours spilled in, a window sunk into it with the brand's artwork, and the product on its own devices standing out of the frame (`devices`, `pane` in `site.ts`, made by `scripts/work-pictures.mjs`); it leans a little toward the mouse, and results count up. The filters (View, Platform) stand over the shared bottom navbar and live in the address (`?view=grid&platform=web`). The deck **never ends in either direction** (Brama, 2026-12-17): the list is a ring, a platform with one or two works is laid out twice to fill it (`copiesFor`; the copies are `aria-hidden` and out of the tab order), and the scroll is put back in the middle by whole rounds whenever it rests; the Grid is an ordinary page with an end. The deck is the page's own scrolling over a sticky stage, its scrollbar hidden, settling on a card when it stops (`stack.ts` holds the tested numbers, `Deck.tsx` moves the cards off React); a click on a card behind, or tabbing to it, brings it forward. Behind it space moves as on the home page (Brama, 2026-12-17): `drift.ts`, a small scene from the home's own parts (sky, stars, Earth, Saturn; no bloom, a million pixels at most, 30 frames a second at rest), flying on as the page scrolls, over a still (`assets/space/works/sky.webp`) that stays under reduced motion or without WebGL. **It must not stutter**: the first version ran at 36 frames a second on Brama's laptop because blurs, masks and shadows were worked out again every frame. So blurs and masks are baked into pictures, the bars have no live blur here, and while the deck scrolls only transforms, opacity and the cut of the cards behind change, plus the devices' own layer; never put a CSS `filter`, `mask` or a changing custom property on a card. Measure at 2x pixels before adding to it (it holds 60). Works still being written show under All only, with a planet for a picture; both stills come from `scripts/space-overview.mjs`. Upright screens put the picture under the name; a phone (under 40rem wide) gets only the Grid, with no View to choose (Brama, 2026-12-18); a very low screen gets the Grid; reduced motion gets one plain column. A case opens and closes with the photograph's flight (`CardFlight.tsx`), back to the same view, filters and card. |
| Glass panels, thin edges, floating navbar, tall narrow capitals (home, Works, Exploration) | **Kept**, Brama's exception (2026-12-17) | After his reference AetherFlow: the home's buttons and navbar are panes of see-through glass (`.space-glass`: `--glass`, a 1px `--glass-edge`, a blur), fully round, with a thin arrow (`Arrow.tsx`). Display lines (the welcome, a planet's name) are **Big Shoulders** light, in capitals (`font-tall`, `text-(length:--step-tall)`); buttons, links and labels are the same face in sentence case. Epilogue stays as the fallback text face of the page. Work names on the Works cards are the same face in bold. This overrides the house bans on glass, thin rules and floating navigation **for the universe only** (home, Works, Exploration, About and the case studies); the other pages keep the paper world. |
| About page (`/about`) | **Laid out again** (Brama, 2026-12-23: he likes how it flows, what he found ugly was how the content was arranged; a version with his photograph standing still on the left was built and dropped the same day, do not bring it back) | Out in the universe (`routes/About.tsx`, sections in `components/about/`, copy in `content/about.ts`, every fact from his CVs of 2026-12-23, the ATS one being the fuller). **First screen**: his photograph at Kawah Putih with its sky cut out (`scripts/about-portrait.mjs`), his name (`h1`) rising behind the ridge, the bare branches in front of the letters; roles, buttons, three facts. **Everything under it keeps to one grid of 5 and 7** (`.about-split`): what a part is about on the left, holding still (`.about-side`), what there is to say going by on the right; never centred columns, never a screen with one sentence on it. In order: the **full summary**, its words lighting up as they are scrolled past (`words.ts`); the **map of the years** (`Orbits.tsx`, numbers in `journey.ts`, tested), which Brama chose over a list told company by company (2026-12-23): a line for each of the fifteen places, oldest first, sunlit where he led, and the chosen one **told in short** on a pane beside it (under its line below 64rem): the company with its logo, its field, the roles with their periods, the projects by name, and nothing more (Brama, 2026-12-23: with what he did, results and pictures it was too dense); one is always open, the lines never move when another is chosen; the people, their photographs coming over one another into a stack; awards and training; the contact. The summary and the projects always stay (he missed them when they were cut). What flows is on the scroll itself: titles rise letter by letter (`Wave`), planets pass at the right edge beside the parts marked `data-planet` (`FROM_EARTH`). Without scroll timelines or under reduced motion it all simply stands there. A company's picture is **its logo, always a 1:1 square of one size** (`logo`), cut from the files in `assets/images/journey/` (1104×800; `fit=contain` with the file's own ground when the logo is wide); a place without one shows none, never a placeholder. The volunteers are **KitaBisa**, not Siap Bantu; Coptera and Bisain are left out as he asked. The end is **small** (its first line was far too large for him): email and WhatsApp/phone as two buttons, one bar of glass with CV, LinkedIn, Dribbble, Instagram, ATS CV and the planet maps' credit. The navbar stays in the middle at the foot, as on every page. `/contact` leads to `/about#contact`. |
| Light theme | **Removed** | Figma is dark only. `theme.tsx` is gone; do not reintroduce a toggle. |
| Hand-drawn fasteners (clip, pin, nail and band, tape, binder clip) and brush stroke | **Redrawn** at the Figma sizes: fasteners in `src/assets/fasteners/`, the brush inline in `kit/Actions.tsx` | The Figma exports could not be downloaded from the build sandbox. Replace each fastener file with the Figma export of the same name when available; the brush path is one `d` attribute. |

Tokens live in `src/styles/index.css` and are exposed as Tailwind utilities (`bg-ground`,
`text-slate`, `bg-paper`, `font-title`, `font-hand`, `font-marker`…). **Every colour,
shadow and easing curve is a token**, never a raw value in a component: colours and
shadows are named in `:root` (the kraft folders, sticky notes, cork, pin, steel, brush
streaks, `--shadow-float` for real overlays…) and mapped in `@theme`; SVG attributes use
`var(--name)`. JS curves come from `src/lib/motion.ts` (`ease.quint`, `ease.flight`…),
CSS ones from `--ease-<same name>` (`ease-(--ease-quint)`); both page flights, the
works print and the Works card, use `ease.flight`. `npm run lint:tokens` (part of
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

On the solar system home: `few-pictures` (the whole screen is one rendered picture, a
canvas painted with photographic planet maps, which the inspector does not count) and
`reduced-hidden` (the planet names are labels that show on hover or keyboard focus, not
an entrance held back by motion). It sees the page before Start exploring is pressed. Its
accepted WARNs: `no-footage` and `still-page` (the scene itself moves, on a canvas) and
`pinned-over-picture` (the opening line stands over deep space, and the page never scrolls).

On Works the inspector's `outlined-box`, `late-title` (the card rises in), `covered-text`,
`glass`, `pinned-over-picture` and `long-pin` are the glass deck itself, as Brama asked for it;
`no-title` too (the card needs the whole width, so the name is for screen readers and the lit link names the page), and `off-centre` (it measures the artwork's transparent edge, which its window cuts off).

On Exploration the globe fills the screen as the deck does on Works, and the List shows
no title either (Brama, 2026-12-18), so `no-title` and
`late-title` (the name is for screen readers; the lit link names the page), `still-page`
and `no-footage` (the globe moves, on a canvas) and `first-action` (the cards are the
action) are accepted.

On About the inspector's `headline-lines` and `untitled-section` (each title is there twice, once for screen readers and once in letters),
`covered-text` (his name behind the picture's branches, text passing under the floating navbar), `pinned-over-picture` and `long-pin`
(the titles and the pane that hold still beside what goes by), `lopsided`, `off-centre` and `blank-gap` (the left of the grid holds only the title),
`statement-length` (the summary, whole as he asked), `outlined-box` (the glass panes' thin edge), `mixed-font-headline` at 390 (a line's name and its period),
`size-count` and `no-footage` are accepted.
On a case study `outlined-box`, `covered-text`, `off-centre`, `no-footage`, `size-count` and `mixed-font-headline` are accepted, plus `hairline` (the HMW board's rules, which Brama asked for).
On Goldenbird also `off-centre` (the haul's stage starts at the column's left edge and runs to the page's right margin), `pinned-over-picture` (the stage holds still by design), `contrast` (Goldenbird's own badges inside the prototype) and `headline-lines` at 390 (it reads the names on the road as one headline).
On both case studies `headline-lines` at 390 too: it counts the chapter's name inside the heading as a line of the title.
On Gotrade Options Trading also `headline-lines` (the sentence the page is about, set large on purpose; it is counted with its hidden twin for screen readers) and `covered-text` (that sentence going by under the floating navbar).
On Gotrade Referral also `headline-lines` at 768 (as at 390: the chapter's name counts as a line of the title).
On Gotrade Account Approval also `empty-middle` (the sky between the two phones being compared, which the inspector does not count as pictures).
On School Bus Tracker also `empty-screens` and `blank-gap` (the day's hours stand far apart on open sky, beside a phone the
inspector does not count), and what it finds inside the prototype, which is Bluebird's app as Brama drew it: `icon-cards` (the list of
children) and `contrast` (its status badges and its disabled button).

### Exploration (`/exploration`)

The page's address is `/exploration` (Brama, 2026-12-18); the old `/playground` redirects
there with its query. The code keeps the old name (`routes/Playground.tsx`,
`components/playground/`, `content/playground.ts`).


The design shots on one huge globe (Brama, 2026-12-17, after motionsites.ai's
"Astrosphere"; it replaced the endless canvas), in `src/components/playground/`.
**The globe always runs off the screen, yet must read as a ball**: its radius stops just
short of the corners, where the sky shows past the curve (`globeRadius`), and zoom never
goes below 1. The cards lie close together, 19 rows with a little room between them
(Brama, 2026-12-18), the shots dealt so that copies keep apart (`dealSphere`). A throw glides
on and runs down into the globe's own slow turn, the way it was thrown, never to a stop
(`throwSpeed`, `coast`, `FRICTION` in `sphere.ts`). Two fingers on a trackpad do the same (Brama, 2026-12-24;
it used to stand still after them): `swipe.ts` tells from the wheel events when the fingers
were lifted, the globe is let go there, and fingers put down again stop it. A card
under the pointer or lit for the keyboard pops: it grows, stands off the ball and is
drawn by a copy of its own after all the others (`raise` in `globe.ts`), so no
neighbour covers it. The copies are made once and kept, and no geometry shares its
buffers with another: letting one go once took the shape from under the others, and
cards vanished. A click flies the tile, at its lifted size, into the viewer at the dialogs' own pace
(`FLY` in `ShotViewer.tsx`; a slower flight was tried and felt slow, Brama 2026-12-18): only the picture leaves the tile,
its window opening out from the tile's 3:2 cut to the whole shot (transforms on the
window and the picture), while the viewer's glass (`.shot-glass`, `.shot-depth`) fades in
round it and the words come last; closing runs it back. The globe draws at once when a
tile is taken or put back (`now` in `globe.ts`), so the hand-over falls in one frame. Tested numbers are in `sphere.ts`; `globe.ts` draws (three.js, its
own chunk), `cardPicture.ts` paints each tile once: **only the shot itself**, 3:2 with slightly
rounded corners, no glass and no name (Brama, 2026-12-18; the viewer and the List keep
the Works' glass cards), so a tile is never DOM and turning costs two draws per shot. Drag, throw, wheel,
pinch, arrows and +/− move it; left alone it turns by itself (60 frames a second while
moved, 30 at rest, none while a shot is open). There is **no Pause button, as Brama asked**:
it rests while held, while a shot has keyboard focus or is open, and never turns by itself
under reduced motion. Every shot is also a real `<button>` (`ShotGlobe.tsx`, for screen
readers and the keyboard); focusing one turns the globe to it.

A click flies the card into `ShotViewer.tsx` (native `<dialog>`, the same glass) and back into its place.
Its only buttons are See the live design and Close, one above the other on a phone: no previous and next, by button or by
arrow key (Brama, 2026-12-25). The filters, View (Grid/List) and Category, are the
Works' (`FilterGroup.tsx` in `universe/`) and live in the address (`?view=list&category=web`).
**Grid is Brama's name for the globe** (2026-12-18), and it is the first view.
The List (`ShotList.tsx`) is the first view under reduced motion and the only one without
WebGL. Behind both is the Works' own moving space (`SpaceBackdrop`): behind the Grid only the
Milky Way and the stars, no planets (`bare` in `drift.ts`, which also slows it at rest),
its sky swinging a little with the globe (`look`); behind the List, Earth and Saturn too.
Switching views is not a cut (Brama, 2026-12-18): the old view fades out, then the new one
in (`.view-out`, `.view-in`, `shown` in `Playground.tsx`), while the planets fly off the
screen into the Grid, or come back in from outside it into the List (`arrive.ts`, drawn by
`drift.ts` on the pages' flight curve; behind the globe it draws with few pixels only once
they are out).

Shots are listed in `src/content/playground.ts` (validated at load) and their
files live in `src/assets/shots/`.

### Designs with a page of their own (`/exploration/<page>`)

New Exploration designs are made in five steps (Brama, 2026-12-25): he gives an example, it becomes a full landing page in
Figma, he reviews it, it is built here and moves, it joins Exploration. Clicking one opens the usual viewer, where a short
film of the page plays by itself (**no Pause button**, Brama, 2026-12-25; under reduced motion only the still picture), and
"See the live design" opens the page in a new tab, so Exploration itself never carries it. To add one: `page` on its entry in
`content/playground.ts`, a lazy route in `App.tsx`, and `scripts/exploration-teaser.mjs`, which films the built page frame by
frame and writes both the film (`assets/explorations/<page>/teaser.mp4`) and the tile's picture, its first frame.

Such a page is a world of its own: its colours, faces and layout come from its own Figma frame and live in its own CSS file,
and none of the site's tokens, bars or house style apply to it. The rules on content, pictures, reduced motion, real controls
and the GPU do. It says that it is a design concept; its names, prices and figures are invented for the design.

**SPEED** (`routes/exploration/Speed.tsx`, `components/exploration/speed/`; Figma "Web Design", node 19:41): a badminton
brand. Everything is placed in units of the Figma frame (`--u`: 1440 across from 64rem, 390 below, where there is no Figma
frame). **One ribbon is the whole page**: the shuttle's trail, wrapped round the player's ankle, hit where the chosen shot
starts, and going on through every section until the shuttle lands on the name. `ribbon.ts` is its geometry and `layouts.ts`
its two ways (both tested), `flight.ts` draws it: only the short path the tip is in changes, and at rest nothing is drawn at
all (measured: 0 ms/s of GPU at rest, 29 ms/s and 60 frames a second while scrolling). A piece is behind the pictures or in
front of them by the page's one stacking order in `speed.css`: never give a section a transform, an opacity or a z-index, or
its pictures leave that order. Choosing a shot also decides the racket sold in the next section. The product is drawn the
same in every picture (the white mesh shoe with the forked green panel, Brama's choice): a new picture has to match it.
On its page the inspector's `first-action` (the button's fill is drawn by `::before`), `no-footage`, `off-centre` (the player's
hand reaches the edge) and `untitled-section` (the racket's heading is far down its section) are accepted.

**Kedai Minggu** (`routes/exploration/Minggu.tsx`, `components/exploration/minggu/`; Figma "Web Design", node 27:30): a
coffee house where every day is Sunday, in soft vintage colours, with Oyen, the cat who runs it. Placed in units of the
Figma frame like SPEED (`--u`). **Its photographs are taken apart, so that things in them can move**: the first screen is one
picture (`room`) with an empty booth laid over the cat, the cat cut out, his cup in front of him (`mug`) and nine positions
of his eyelids side by side (`lids`, `lids.ts`). The lids follow the curve of the eye with the lash line on their edge; a
closed-eyes picture wiped in from above looked wrong (Brama, 2026-12-25). The four lights of the room, the lit lamp and
the unlit front of the house are baked into pictures too, so nothing is blended or blurred while the page runs. The
calendar (`sheets.ts`) tears by its button, a click or a pull with the mouse; a finger scrolls the page and tears with a tap.
The hours (`light.ts`) are windows as wide as the room, moved by transforms only. Measured: 0 ms/s of GPU at rest, 47 ms/s
and 60 frames a second while scrolling. When filming a new page, its `teaser.mp4` must exist before its entry in
`content/playground.ts` does, or the build is refused; `press` in the film script clicks things on the way.
On its page the inspector's `headline-lines` (the handwritten notes and labels), `covered-text` (sheets of the calendar lie
on one another), `late-title` (the h1 comes in with the opening), `no-title` at 768 (the word fills the first screen, the h1 is
under the picture), `edge-text` and `side-scroll` (on a phone the table is moved along with a finger),
`mixed-font-headline`, `size-count`, `no-footage` and `off-centre` are accepted.

**Afterheat** (`routes/exploration/Afterheat.tsx`, `components/exploration/afterheat/`; Figma "Web Design", node 35:295): a
design studio seen through a heat camera, in the navy, cyan and orange of Brama's reference (he turned the name DEMAM down;
names he likes are short, strong English ones). Placed in units of the Figma frame like the others (`--u`). **Its pictures
are heat, not colour**: `assets/explorations/afterheat/heat/` holds grey files whose value is how warm a point is, and
`ramp.ts` (tested) is the one set of colours they are painted with, so a touch really warms a picture and it cools again.
`stove.ts` is a single WebGL2 canvas off the page that paints every glass and is copied onto it; `warm-glass.ts` decides when
(never at rest); `field.ts` (tested) is the warmth a hand leaves, `steps.ts` the footprints that come one by one, `hold.ts` the
button at the end that warms the hand while it is held (a tap or a key does it too). To change a picture, change its grey
file **and** the coloured still of the same name beside it: the stills are what reduced motion and a browser without WebGL
get. A line of `.heat-type` (Anton) is exactly as high as its capitals, so Figma's own tops can be used as they are.
Measured: 0 ms/s of GPU at rest, 13 beside the sleeper who breathes (8 frames a second), 58 and 60 frames a second while
scrolling, 91 while a picture is being touched; capped at 1.3 million pixels a glass and 60 frames, on a 120 Hz screen too.
On its page the inspector's `few-pictures`, `lopsided` and `blank-gap` (the pictures are canvases, which it does not count),
`gradient-text` (the letters filled with the same heat), `eyebrow` (a date printed on a poster), `covered-text` (checked by
hand: nothing covers it), `palette-cream` (the hottest colour), `size-count` and `no-footage` are accepted.

**Clevero** (`routes/exploration/Clevero.tsx`, `components/exploration/clevero/`; Figma "Web Design", node 43:705): a school
for online courses, in navy, pink, sky and yellow, its people all in one near-photo style (Brama turned animals down: it
has to look like education at a glance). Placed in units of the Figma frame like the others (`--u`). **One pencil goes
through the page**: it draws the line in the first screen (`Hero.tsx`), the lesson, and the way from month to month as the
page is scrolled (`Path.tsx`, `scrolled.ts`). **The lesson is real** (`Lesson.tsx`): it draws a cup, stops at 4.12 and waits
until the visitor has dragged the pencil round the handle, or presses play; the bar and the three stages go to any second,
and everything on the sheet follows from that second (`drawing.ts`, `board.ts`). The filters show twelve courses in all
(`shelf.ts`), the to-do app in the students' work can be used (`tasks.ts`). The pencil's place is its SVG `transform`
attribute: a CSS `transform` on it wins and holds it still. Measured at 2x pixels: 29 ms/s of GPU and 30 frames a second beside the
turning stars, nothing drawn beside the courses, 112 ms/s and 60 frames while scrolling, 86 while the lesson plays (at a
film's 30 frames; a hand gets every frame).
On its page the inspector's `eyebrow` (what the student is doing, on the card above its name), `outlined-box` (the orbits),
`blank-gap` (it films twelve screens and the page is longer below 64rem), `edge-text`, `side-scroll`, `off-centre` and
`empty-middle` (the three cards are moved along with a finger there), `covered-text` (the cap flying past the price),
`size-count` and `no-footage` are accepted.

**Lumen** (`routes/exploration/Lumen.tsx`, `components/exploration/lumen/`; Figma "Web Design", node 52:1508): a trading
app, redone from Brama's own older page and put in its place in Exploration. Black, formal and luxurious, never colourful:
greys and **one colour, `--lumen-ice` #ade6f6, the button of the old design, which Brama said must not change**. Placed in
units of the Figma frame like the others (`--u`). **Light goes through the whole page**: the price comes in as a line of light, the
logo as a piece of real glass splits it into four markets, and the same glass is the knob of the switch at the end. The glass
is three.js (`studio.ts`; `beams.ts` the first screen, `knob.ts` the switch), loaded only when its canvas comes near and only
drawn while something moves (`loop.ts`); its shape is a file made by `scripts/lumen-crystal.mjs`, so that no code for making
solids sits in the three.js chunk Home loads too. The stills under it (`light`, `switch-on`, `switch-off`) are photographs of
that same scene at 2880 across: take them again when it changes, they are what reduced motion and a browser without WebGL get.
In a shader never raise a value that can fall under 0 to a power: at some sizes one such point turned the whole picture black
through the bloom. The words open as soon as the typeface is in and never wait for the glass. **The line under which a trade
stops is dragged** (a range input), and the page and the phone both say what that is in money (`risk.ts`); the hours run from
13.30 to 20.15 in Jakarta once (`clock.ts`), all tested. Attributes the site's own CSS uses (`data-open` on About) must not be
used here: its rules reach these pages. Measured at 2x pixels: 0 ms/s of GPU at rest (Home: 136), about 150 and 60 frames a
second while scrolling, 170 for the slow pulse every nine seconds (at 30 frames), about 200 while the mouse turns the glass.
On its page the inspector's `eyebrow` (what a trade costs you, beside its price), `covered-text` (the phone and its words
coming in), `size-count`, `measure` (two notes on one line) and `no-footage` are accepted.

**Nefton** (`routes/exploration/Nefton.tsx`, `components/exploration/nefton/`; Figma "Web Design", node 52:1789): a
marketplace of one-off characters, redone from Brama's own older page, its charcoal, orange and Poppins kept, and put in its
place in Exploration. Placed in units of the Figma frame like the others (`--u`). **The capsule is the letter O, and someone
lives in it**: a head stands out over its ring while the shoulders stay inside, so a picture is there twice, cut at the neck
(`Ring` in `parts.tsx`, `NECK` in `pictures.ts`), and both must always move as one. **The reels are real** (`Mixer.tsx`,
`faces.ts`): hair, eyes and mouth are dragged, thrown, stepped or spun, all six with their eyes on one line (`EYES`), and the
face they make is the one that stands in the O at the end. The auction answers (`bids.ts`: Ivo goes on up to 4.10), the shelf
opens under the mouse by `clip-path` and transforms only, and Wink's pupils follow the visitor (`Eyes.tsx`): they are drawn
by the page over `eyes.webp`, his face with the pupils taken out by `scripts/nefton-eyes.mjs`. No dead controls: the search
opens the capsule it finds, "Connect wallet" puts in an example wallet, nothing touches a real one. No three.js and no canvas.
Measured at 2x pixels: 0 to 8 ms/s of GPU at rest (Home: 137), about 100 and 60 frames a second while scrolling, 100 while the
reels spin, 30 while the eyes follow, about 210 while the mouse is swept along the shelf.
On its page the inspector's `headline-lines` below 64rem (the chain's title), `small-title` (the h1 is the picture title, its
words there for screen readers), `edge-text`, `side-scroll`, `off-centre` and `empty-middle` (the shelf is moved along with a
finger there), `first-action` at 768 (the title fills the first screen), `size-count` and `no-footage` are accepted.

**Redline** (`routes/exploration/Redline.tsx`, `components/exploration/redline/`; Figma "Web Design", node 61:2101): a car
showroom, **one section on one screen, not a landing page** (Brama, 2026-12-25), with five cars, each in a room of its own
colour. Placed in units of the Figma frame like the others (`--u`; from an aspect of 6:5 the wide frame, under it the tall
one). **Its motion follows the film Brama gave, watched frame by frame** (he sent back a first version in which the rooms
slid past): the rooms stand still and the next one **wipes** over the last, its edge upright on the wall and at a slant on the
floor, lit in its own colour; the car drives in behind that edge and rolls to a stand; only then do its room light up and the
letters of its name come **up out of the floor one after another**, the maker's sign turning to the front as it rises behind
them, and the facts line by line. Leaving, all of it sinks back. No turning round of the cars, as he asked. One number, `pos`,
the place on the road, moves everything (`Showroom.tsx`), so a finger, the wheel, the arrows and the gear lever all play the
same thing; `road.ts` (which car is where), `show.ts` (edge, letters, sign, lights) and `swipe.ts` are tested. The wipe is two
windows moved by transforms with the picture in them moved back as far: never a changing `clip-path` or mask. The letters are
sheets cut by `scripts/redline-letters.mjs` from `source/name-<car>.webp`, the turning wheels by `scripts/redline-wheels.mjs`.
Attributes the site's CSS uses (`data-line`) must not be used here. Prices are US list prices taken as examples.
Measured at 2x pixels: 0 ms/s of GPU at rest (Home: 74), 109 and 60 frames a second while changing cars without a stop.
On its page the inspector's `first-action` (the arrows and the gears are the action), `small-title` and `name-only-title` (the
h1 is the car's name, which also stands behind it in letters as pictures), `all-centred` on a tall screen and `no-footage` are
accepted.

**Iris** (`routes/exploration/Iris.tsx`, `components/exploration/iris/`; Figma "Web Design", node 67:2735): a streaming
service with five shows and nine films that do not exist. Placed in units of the Figma frame like the others (`--u`; the first
screen by its shape, the sections under it by their width). **Everything on it that opens or turns is a part of a camera.** The
first screen changes shows with a match cut: a round thing stands behind every cast (moon, record, star, bowl, clock), it turns
over like a coin and the next world opens out of the hole (`turn.ts`; the road and the swipe are Redline's). Under it: the ring of
a lens with the time you have on it, and the hour the lights go out by the visitor's own clock (`Ring.tsx`, `dial.ts`); a dark
wall of posters with a loupe that follows the mouse, a finger or the focus, where a click puts a film on My list
(`Wall.tsx`, `lens.ts`); six episodes under six moons, the next night opening out of the moon that is pressed (`Moons.tsx`,
`moon.ts`); the plans as the eight blades of an aperture (`Sofa.tsx`, `aperture.ts`); and the round close of an old film on the
way to the credits (`End.tsx`). A round window is always `porthole.ts`: two transforms, never a changing `clip-path` or mask.
Stops, moons and plans are native radios. Every title has its own lettering; the nine films bring only the letters of their
titles (`fonts/iris-<film>.woff2`, 1 to 2 kB), so **a changed title needs its font file made again**, and the posters have
theirs baked in. No groups of people in a generated picture: they came out as cartoons, so the sofa is socks. A file may not
differ from another only by a capital (`Ring.tsx` and `ring.ts` are one file on a Mac). Measured at 2x pixels: 3 to 19 ms/s of
GPU at rest (Home: 150), 7 to 30 beside the living first screen, about 150 and 59 frames a second while scrolling, 80 under the
loupe, 110 to 137 while something opens or turns.
On its page the inspector's `late-title` and `no-title` (the h1 is for screen readers, the picture title is a show's name and
comes in with the opening), `gradient` (the scrims over its photographs), `eyebrow` (the time on the ring), `covered-text`,
`off-centre` at 768, `size-count` and `no-footage` are accepted.

Content that is still missing is listed at the top of `src/content/site.ts` (team photos).
Never fill a gap with a placeholder colour block or invented work. The works list holds six items (Brama, 2026-12-03): five case studies and one "in progress" note (`status: 'in-progress'` in `site.ts`), an honest placeholder, not an invented project, for the next one to replace.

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
   flies the camera with `animate`). three.js is the one chunk allowed past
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
9. **Use the shared helpers instead of writing another copy** (each was two or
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

**And measure the GPU on every page you work on** (Brama, 2026-12-18): on the production
build, a Chrome trace's GPU task time per second at rest and while interacting, next to a
blank page and the other pages, plus the frame rate (60 while moving, 30 or less at rest).
Report the numbers and cut what costs (pixels per frame, frames at rest, textures, passes).
His laptop runs other GPU work, so the system's GPU percentage means nothing there.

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
