# Solar System Home Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the home page with one interactive, realistic solar system in deep
space. It opens with "Welcome to my universe" revealed word by word. Download CV and
LinkedIn sit at the top centre, and a navbar sits at the bottom centre.

**Architecture:**
- The three.js world is a plain imperative module (`scene.ts`), loaded with a dynamic
  `import()` so the welcome line paints first.
- React (`Universe.tsx`) mounts the canvas and draws the interface over it: the intro
  words, the buttons, the navbar, the page title, and one real button per planet that
  follows it on screen.
- Orbits, scale maps and intro timing are pure `.ts` with Vitest tests.

**Tech Stack:** Vite 8, React 19, TypeScript, Tailwind 4, three.js (+ `OrbitControls` from
`three/examples/jsm`), `@fontsource/epilogue`, Vitest, Playwright for browser checks.

**Spec:** `docs/superpowers/specs/2026-12-17-solar-system-home-design.md`

## Global Constraints

- **Git:** work only on branch `claude/zealous-wright-8h3whr`. No commit or push unless
  Brama asks. Never push to `main`, and don't bring up pushing to `main`.
- **Copy:**
  - Every interface word lives in `src/content/site.ts` as `{ en, id }` and is read with
    `t()`.
  - The welcome line is exactly "Welcome to my universe" (en). The Indonesian is
    "Selamat datang di semestaku".
- **Tokens:**
  - Colours, shadows and curves are tokens (`npm run lint:tokens`). In JS that includes
    the three.js material colours: they are read from CSS custom properties at start-up,
    or kept in one constants block marked `token-ignore:` with the reason.
  - JS easing comes from `src/lib/motion.ts`.
- **Type:** Epilogue only on the home page. Display weight 900, tracking −0.04em, leading
  0.9. Text weight 400 and 500.
- **Look:** one button shape, fully round and flat. No glass and no blur, no shadows or
  gradients in the DOM interface.
- **Contrast:** `--muted` at 4.5:1 or more on the ground. Text at 16px or more, small
  notes at 13px or more.
- **Reduced motion** (`useReducedMotion()`):
  - The welcome line appears at once, with no camera flight.
  - Planets stand still; fly-to is an instant cut.
  - Controls still work, with no damping.
- **Performance:**
  - Pixel ratio `min(devicePixelRatio, 2)`, or 1.5 when `pointer: coarse`.
  - Rendering stops while `document.hidden`.
  - Phones get the 1k textures.
- **Build:** three.js loads only in the home's lazy universe chunk. The build finishes
  with no Rolldown warnings, which rules out a chunk-size warning (raise
  `build.chunkSizeWarningLimit` only for the scene chunk if three.js alone trips it, and
  say why in a comment).
- **Images** are imported, never written as string paths, and every `<img>` has `width`
  and `height`.
- **Done means:** `npm run format && npm run check && npm run build` pass, and the page has
  been looked at in a browser at 1440×900 and 390×844, frames at viewport size only.

## Review Focus

1. **The window resizes or the phone rotates mid-scene.** The canvas, camera aspect and
   planet buttons follow, with no stretched sphere. A test in Task 2 covers `fitCamera`.
2. **Tab while the intro is still playing.** Focus or any key skips the intro to its end
   state, and nothing is focusable underneath it before then. Checked in Task 5.
3. **WebGL is missing, or the scene import fails.** The still overview image shows and the
   interface still works. Checked in Task 6 with WebGL disabled.
4. **Clicking a planet that sits behind the sun or off screen.** Its button is hidden
   (`visibility:hidden`, out of the tab order) while it is behind the camera or the sun.
   `isOccluded` is tested in Task 2.
5. **Rapid repeated clicks on planets during a flight.** The latest target wins and the
   camera never ends inside a planet. Checked in Task 4.

---

### Task 1: Space tokens, type, copy and routes

**Files:**
- Modify: `package.json` (add `three`, `@types/three`, `@fontsource/epilogue`)
- Create: `src/assets/fonts/epilogue-latin.woff2`, `epilogue-latin-ext.woff2` (variable
  400–900, copied from `@fontsource-variable/epilogue` or `@fontsource/epilogue`)
- Modify: `src/styles/index.css`
  - `@font-face` Epilogue
  - tokens `--space`, `--space-surface`, `--starlight`, `--space-muted`, `--sunlight`,
    `--sunlight-ink`, `--orbit`, mapped in `@theme` as `bg-space`, `text-starlight`,
    `font-epilogue`…
- Modify: `src/content/site.ts`: a `universe` block (below)
- Modify: `src/App.tsx`: `/contact` → `<Placeholder />`

**Interfaces — Produces:**

```ts
export const universe: {
  welcome: ReadonlyArray<Bilingual>;          // one entry per word: Welcome / to / my / universe
  title: Bilingual;                           // "Welcome to my universe" (the h1 after the intro)
  role: Bilingual;                            // "Product designer"
  wordmark: string;                           // "Brama Damuharta"
  nav: ReadonlyArray<{ label: Bilingual; to: string }>; // Home /, Exploration /works, Career /experience, Contact /contact
  navLabel: Bilingual;                        // aria-label of the bottom nav
  canvasLabel: Bilingual;                     // aria-label of the scene
  planetsLabel: Bilingual;                    // aria-label of the planet buttons' group
  backToOverview: Bilingual;                  // the close button after a fly-to
  skipIntro: Bilingual;                       // sr-only hint on the intro
  planets: Record<PlanetId, Bilingual>;       // names in both languages
  sun: Bilingual;
  credit: Bilingual;                          // "Planet maps: Solar System Scope, CC BY 4.0"
};
export type PlanetId = 'mercury'|'venus'|'earth'|'mars'|'jupiter'|'saturn'|'uranus'|'neptune';
```

Indonesian welcome words: Selamat / datang / di / semestaku (4 words; count can differ
per language).

Colour values to start from (tune by eye, keeping the contrast rule):
- `--space` #05070d
- `--space-surface` #10141f
- `--starlight` #eef1f7
- `--space-muted` #9aa3b8
- `--sunlight` #ffb547
- `--sunlight-ink` #140c00
- `--orbit` #ff8a3d

- [ ] **Step 1:** `npm install three @fontsource/epilogue && npm install -D @types/three`.
  Expected: they appear in `package.json`.
- [ ] **Step 2:** Add the font files, `@font-face`, the tokens and the `universe` copy.
- [ ] **Step 3:** Add the `/contact` route.
- [ ] **Step 4:** Run `npm run typecheck && npm run lint:tokens`. Expected: both pass.

### Task 2: Solar system model (pure logic, TDD)

**Files:**
- Create: `src/components/universe/system.ts`
- Test: `src/components/universe/system.test.ts`

**Interfaces — Produces:**

```ts
export type Body = {
  id: PlanetId;
  radius: number;        // scene units, compressed
  distance: number;      // semi-major axis, scene units
  eccentricity: number;  // real value
  inclination: number;   // radians, real value
  period: number;        // seconds for one orbit at scene speed
  spin: number;          // seconds per rotation at scene speed (negative = retrograde)
  tilt: number;          // axial tilt, radians
  phase: number;         // starting angle, radians, fixed so the first view is composed
  ring?: { inner: number; outer: number };   // Saturn only, in planet radii
};
export const SUN_RADIUS: number;                // 6
export const bodies: ReadonlyArray<Body>;       // Mercury..Neptune, sun outward
export function sizeOf(realKm: number): number; // compressed radius
export function distanceOf(au: number): number; // compressed distance
export function periodOf(years: number): number;// compressed orbit period
export function orbitPosition(body: Body, t: number): [x: number, y: number, z: number];
export function wordDelays(count: number, step?: number, start?: number): number[]; // ms
export function introLength(count: number): number;  // ms until the camera has landed
export function isOccluded(point: Vec3, camera: Vec3, sunRadius: number): boolean;
export function fitCamera(aspect: number): { distance: number; fov: number };
```

Pinned maps (the tests use these exact values):
- `sizeOf(km) = 0.35 * Math.sqrt(km / 1000)`, so Earth 6371 km → 0.8834 and Jupiter
  69911 km → 2.9264.
- `distanceOf(au) = SUN_RADIUS + 10 * Math.sqrt(au) * 1.6`, so 1 AU → 22 and 30.07 AU →
  93.74.
- `periodOf(years) = 24 * Math.sqrt(years)` seconds, so Earth 24 s and Neptune 24·√164.8
  = 308.1 s.
- `orbitPosition`:
  - The orbit lies in x–z; y is height.
  - Angle θ = phase + 2π·t/period.
  - r = a(1−e²)/(1+e·cosθ).
  - The point (r cosθ, 0, r sinθ) is then rotated about x by the inclination.
- `wordDelays(n, step = 140, start = 250)` → `[250, 390, 530, 670]` for n = 4.
- `introLength(n)` = last delay + 700 (word rise) + 600 (hold) + 1800 (camera) → 3770
  for n = 4.
- `isOccluded`: true when the segment from the camera to the point passes within
  `sunRadius` of the origin and the point is farther from the camera than the origin.
- `fitCamera(aspect)`:
  - Returns fov 40.
  - The distance frames the whole system (radius `distanceOf(30.07)` + 8) across the
    narrower axis: `distance = R / Math.tan(fov/2 · π/180) / Math.min(1, aspect)` with
    R = 101.74.
  - So aspect 1.6 gives 279.5 and aspect 0.46 gives 607.7.

- [ ] **Step 1: Write the failing tests.**
  - `sizeOf(6371) ≈ 0.8834`.
  - `distanceOf(1) === 22`.
  - `periodOf(1) === 24`.
  - `bodies.map(b => b.id)` is in order from the sun.
  - `orbitPosition` at t = 0 for a body with phase 0, e = 0, i = 0 → `[a, 0, 0]`, and at
    t = period/4 → `[≈0, 0, a]`.
  - With inclination π/2 at t = period/4 → `[≈0, a, ≈0]`.
  - `wordDelays(4)` as above, `introLength(4) === 3770`.
  - `isOccluded([0,0,-50],[0,0,50],6) === true`, `isOccluded([30,0,-50],[0,0,50],6) === false`,
    `isOccluded([0,0,20],[0,0,50],6) === false`.
  - `fitCamera(1.6).distance ≈ 279.5`, `fitCamera(0.46).distance ≈ 607.7`.
- [ ] **Step 2:** Run `npx vitest run src/components/universe/system.test.ts`. Expected:
  FAIL (module missing).
- [ ] **Step 3:** Implement `system.ts`. Real km, AU and years go in a table inside it:
  - Mercury 2440 km, 0.387 AU, 0.241 y
  - Venus 6052, 0.723, 0.615
  - Earth 6371, 1, 1
  - Mars 3390, 1.524, 1.881
  - Jupiter 69911, 5.203, 11.86
  - Saturn 58232, 9.537, 29.46
  - Uranus 25362, 19.19, 84.01
  - Neptune 24622, 30.07, 164.8

  Tilts: 0.03°, 177.4°, 23.4°, 25.2°, 3.1°, 26.7°, 97.8°, 28.3°.
- [ ] **Step 4:** Run the same command. Expected: PASS.

### Task 3: Planet and sky textures

**Files:**
- Create: `src/assets/space/` holding:
  - `2k_` and `1k_` WebP of the sun, mercury, venus (atmosphere), earth (day), earth
    clouds, mars, jupiter, saturn, saturn_ring_alpha (PNG, alpha kept), uranus, neptune
  - `milky-way.webp` (4k sky)
- Create: `scripts/space-textures.mjs` (downloads and converts; kept so it can be rerun)

**Interfaces — Produces:** `src/components/universe/textures.ts` exporting
`textureUrls(size: '1k' | '2k'): Record<PlanetId | 'sun' | 'sky' | 'clouds' | 'ring', string>`
built from imports.

- [ ] **Step 1:** Fetch the 2k maps from `https://www.solarsystemscope.com/textures/download/<name>.jpg`
  (CC BY 4.0). The host is in the environment allowlist (checked 2026-12-17: `2k_mars.jpg`
  answers 200).
- [ ] **Step 2:** Convert to WebP (quality 82) with `sharp` (dev dependency) via the script.
  Expected: about 4 MB in total for the 2k set.
- [ ] **Step 3:** Add `textures.ts`. Run `npm run typecheck`. Expected: pass.

### Task 4: The three.js scene

**Files:**
- Create: `src/components/universe/scene.ts`
- Create: `src/components/universe/shaders.ts` (GLSL strings: sun surface, glow, planet
  rim)

**Interfaces:**
- Consumes: `bodies`, `SUN_RADIUS`, `orbitPosition`, `fitCamera`, `isOccluded` (Task 2);
  `textureUrls` (Task 3).
- Produces:

```ts
export type UniverseOptions = {
  canvas: HTMLCanvasElement;
  reducedMotion: boolean;
  coarse: boolean;                 // phone: 1k textures, dpr 1.5
  colours: { orbit: string; sunlight: string }; // read from CSS tokens by the caller
  onFrame: (screen: Record<PlanetId, { x: number; y: number; visible: boolean }>) => void;
  onFocusChange: (id: PlanetId | null) => void;
};
export type Universe = {
  arrive(skip: boolean): Promise<void>; // the intro camera move; resolves when landed
  flyTo(id: PlanetId): void;            // the latest call wins
  overview(): void;
  resize(width: number, height: number): void;
  dispose(): void;
};
export function createUniverse(options: UniverseOptions): Promise<Universe>; // resolves once textures are in
```

What it builds:
- **Renderer:** `ACESFilmicToneMapping`, sRGB output.
- **Sun:** a sphere with a shader of time-animated noise, a `PointLight` (decay 0) and
  low ambient light, plus a glow sprite drawn additively.
- **Planets:** `MeshStandardMaterial` with maps; Earth gets a cloud shell 1.01×; every
  planet gets a fresnel rim from `shaders.ts`.
- **Saturn's ring:** a `RingGeometry` with the alpha map, its UVs remapped radially.
- **Orbits:** `LineLoop`s of 256 points each from `orbitPosition`, colour `orbit`, opacity
  0.35, drawn additively.
- **Stars:** 6000 `Points` on a shell of radius 2000 to 4000, sizes 0.6 to 2.2, colour
  temperatures from blue-white to warm.
- **Galaxies:** three faint galaxy sprites, made procedurally on a canvas.
- **Asteroid belt:** 1500 points between distanceOf(2.2) and distanceOf(3.2), with a
  little height.
- **Sky:** a sphere of radius 5000 with `milky-way.webp`, BackSide, dimmed to 0.35.
- **Controls** (`OrbitControls`):
  - damping 0.06, or off under reduced motion
  - `minDistance` 12, `maxDistance` 1.6 × the `fitCamera` distance
  - `maxPolarAngle` 0.47π
  - pan allowed
- **Overview pose:** camera at elevation 28° above the plane, `fitCamera` distance, looking
  at the origin. Under reduced motion `arrive` jumps there.
- **`flyTo`:** eases the camera (1.2 s, `ease.flight`) to 6 planet radii from the planet,
  on the sun-lit side, then follows it each frame.
- **Loop:** stops while `document.hidden`. Under reduced motion t stays 0.

- [ ] **Step 1:** Build the scene and mount it temporarily from `Home.tsx`.
- [ ] **Step 2: Browser check.**
  - Serve with `npm run build && npx vite preview --port 4173`. Capture 1440×900 at the
    overview, after a drag, zoomed in, and after `flyTo('saturn')`.
  - Expected: realistic lit planets with dark sides, the ring, orbits visible, stars, and
    no console errors.
- [ ] **Step 3: Review Focus 5.** Run Playwright: call `flyTo` three times within 100 ms
  (exposed on `window.__universe` only in dev). Expected: it ends on the last target, and
  the camera distance is above 2 planet radii.

### Task 5: The interface and the intro

**Files:**
- Create: `src/components/universe/Universe.tsx` (mounts the canvas, loads `scene.ts`
  with `import()`)
- Create: `src/components/universe/IntroLine.tsx` (the word-by-word reveal)
- Create: `src/components/universe/BottomNav.tsx`
- Modify: `src/routes/Home.tsx` (renders `<Universe />` only)
- Modify: `src/styles/index.css` (`.space-button`, `.space-button-primary`,
  `.space-nav`, the word-rise keyframes)
- Delete: `src/components/deck/`, `src/content/deck.ts`, `deckUi` and the deck CSS

**Interfaces:**
- Consumes: `createUniverse` (Task 4), `wordDelays` and `introLength` (Task 2),
  `universe` (Task 1).

Behaviour:
- **Layout:** a fixed, full-viewport `main` with no scroll. Wheel and touch go to the
  canvas.
- **Intro:**
  - Words rise from behind their baseline (overflow-clip mask, `translateY(100%)` → 0,
    700 ms, `ease.expo`) at `wordDelays`, set in Epilogue 900 at `clamp(3rem, 9vw, 9rem)`
    in the middle.
  - It fades as `arrive()` runs.
  - The interface (wordmark, EN/ID, CV, LinkedIn, nav, title) then fades up, 80 ms apart.
  - Any pointerdown, wheel or keydown before the end calls skip: the words show at once,
    `arrive(true)` runs, and the interface appears.
  - `sessionStorage['universe:seen']` set means it skips on mount.
- **Top:** the wordmark at top left (a link to `/`), `LanguageSwitch` at top right
  (existing), and at top centre the `profiles.cv` (primary, `download`) and
  `profiles.linkedin` (quiet, `target=_blank` plus an sr-only note) buttons.
- **Bottom left:** `h1` with `universe.title` at `--step-lead`, and `universe.role` under
  it in `--space-muted`.
- **Bottom centre:** `<nav aria-label>` holding a solid `--space-surface` capsule with four
  `NavLink`s; the active one uses `--sunlight`.
- **Planet buttons:**
  - One per planet plus the sun, in a `role="group"`, absolutely positioned from `onFrame`
    by writing transforms straight to refs (no React render per frame).
  - Each button is a 44px hit area with the name shown on hover or focus.
  - `visible: false` → `visibility:hidden` and `tabIndex=-1`.
- **After a fly-to:** the planet's name appears beside it in large type, with a "Back to
  overview" button. Escape does the same.
- **Credit:** `universe.credit` at 13px, bottom right.
- **Mobile:** the top buttons become compact, the nav fits 390px without scrolling, and
  the title moves above the nav.

- [ ] **Step 1:** Build the components and replace `Home.tsx`; remove the deck.
- [ ] **Step 2:** Run `npm run format && npm run check && npm run build`. Expected: all
  pass with no warnings.
- [ ] **Step 3: Browser check (Playwright, production build).**
  - Frames at 0.3 s, 1 s, 2 s, 4 s and after the intro, at 1440×900 and 390×844.
  - Then Tab (Review Focus 2: first Tab skips the intro), Tab to Saturn + Enter, Escape,
    and a reload in the same session (intro skipped).
  - Run with `reducedMotion: 'reduce'` (words at once, planets still).
  - Expected: what the spec describes, and no console errors.

### Task 6: Fallback, gate and record

**Files:**
- Create: `src/assets/space/overview.webp` (a 2400×1500 capture of the overview from the
  production build)
- Modify: `Universe.tsx`. When `createUniverse` rejects or WebGL is missing, show
  `<img src={overview} width height alt>` behind the same interface.
- Modify: `CLAUDE.md`. Replace the deck row with a "Home as a solar system" row (theme,
  dealt type Epilogue / direction `type-only-statement` seed 576427914, palette taken
  from the subject, the bottom navbar as Brama's exception to the floating-nav ban, the
  texture credit). Update the Rules text that names `AboutLetter`/home-only constraints
  only where it is now wrong.

- [ ] **Step 1:** Capture `overview.webp` with Playwright and wire the fallback.
- [ ] **Step 2: Review Focus 3.** Launch Chromium with `--disable-webgl` and load `/`.
  Expected: the still image shows, and the nav and buttons work.
- [ ] **Step 3:** Run the taste gate on the production build (CLAUDE.md command, with
  `--allow shadow,gradient,palette-cream,font-count`). Expected: 0 FAIL; each WARN is
  defended in the report.
- [ ] **Step 4:** Run `npm run format && npm run check && npm run build` one last time.
  Expected: pass, no warnings.
