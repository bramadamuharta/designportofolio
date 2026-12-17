# Home as a solar system — design

Date: 2026-12-17 · Branch: `claude/zealous-wright-8h3whr` · Status: waiting for Brama's approval

## Intent

Brama is rebuilding his portfolio around a new theme: **space, futuristic and clean**.
The home page goes first, so that the style and the design direction take shape before
any other page is touched.

The home page is **one interactive, realistic solar system**. The sun sits in the middle,
with eight planets on their orbits. Behind it lies deep space: thousands of stars and a
few faint distant galaxies. The look follows Brama's reference image: a tilted view from
above, the orbits seen as ellipses drawn in thin glowing lines, planets of different
sizes and textures. It is interactive and more polished than that image.

## Decided by Brama

- **Theme:** space, futuristic, clean. It replaces the paper world on the home page.
- **Home content:** only the solar system. Visitors can rotate, zoom and pan it freely.
- **Opening:** the line "Welcome to my universe" appears **word by word**, so the rhythm
  is easy to read. The view then moves into the solar system.
- **Top centre:** a Download CV button and a LinkedIn button.
- **Bottom centre:** a navbar with Home, Exploration, Career, Contact.
- **Planets are scenery (option 1).** Clicking a planet flies the camera to it and shows
  its name. The portfolio's content is reached through the navbar. Planets may become
  content later (option 2) without rebuilding the scene.
- **Build approach A:** three.js written directly, with no React Three Fiber.
- **Home first.** Other pages are left alone for now.

## Goals

- In five seconds a first-time visitor reads the welcome line, sees a solar system that
  feels real, and understands they can move it.
- Moving the system with a mouse, a trackpad or a finger feels smooth and natural.
- Download CV, LinkedIn and the four navbar links are always one click away.
- It stays smooth on a mid-range phone and degrades gracefully where it can't.

## Non-goals (for now)

- Restyling Works, case studies, Playground or Experience.
- Planets standing for projects or jobs.
- Astronomical accuracy in scale or distance.
- Sound.

## Anti-goals: a failure even if it technically works

- It looks like a generic three.js demo: plastic spheres, a flat black background, rainbow
  colours.
- It stutters on a phone, or the fans spin on a laptop.
- The intro is long or cannot be skipped. It must be under about 4 seconds, and any click
  or key skips it.
- Text or buttons are hard to read over the stars.
- Something can only be done with a mouse.

## Approaches considered

| | Approach | Trade-off | |
| --- | --- | --- | --- |
| A | three.js written directly; the scene lives in a plain module and React only mounts the canvas and the interface | Lightest real 3D, about 130–150 kB gzip in its own chunk; every frame runs outside React | **Chosen** |
| B | React Three Fiber + drei | Quicker to assemble, but about 50 kB heavier, with every frame going through React | Not chosen |
| C | Fake 3D on a 2D canvas | Lightest, but it can't be rotated freely and won't look real | Dropped |

## Design

### What appears, in order

1. **Intro (about 3.5 s).**
   - A deep-space ground with the starfield, still.
   - "Welcome to my universe" is set large in the middle. Each word rises from behind its
     own baseline, about 140 ms apart, with a strong ease-out.
   - A short hold, then the line fades as the camera travels in from far away, out of the
     stars, and settles on the tilted overview of the reference image.
   - Any click, tap or key skips straight to the end state.
   - It plays on every fresh load of the site. Coming back to Home from another page
     within the same visit skips it. *(My call.)*
2. **End state.**
   - The solar system turns slowly: planets orbit and spin, and the sun's surface moves.
   - The interface fades in, staggered: the CV and LinkedIn buttons at top centre, the
     navbar at bottom centre, and the page title at bottom left.

```
 Brama Damuharta              [ Download CV ]  [ LinkedIn ]                    EN | ID
        ·        ✦            .  - ‾ ‾ ‾ ‾ ‾ ‾ ‾ - .               ·        ✦
   ·          .  - ‾     . - ‾ ‾ ‾ ‾ - .           ‾ - .      ·
        (       ●      (        ☀        )      ◐           )        ·
   ✦          ‾ - .     ‾ - . _ _ _ _ . - ‾        . - ‾         ✦
     ·              ‾ - . _ _ _ _ _ _ _ _ _ _ . - ‾      ·            ·
 Welcome to my universe
 Product designer          [ Home  Exploration  Career  Contact ]
```

### The scene (three.js)

- **Sun.** An emissive sphere whose surface is animated by a noise shader, plus a soft
  glow drawn additively. It is the only light: one point light, so every planet has a dark
  side facing away from it.
- **Planets.** Mercury to Neptune as textured spheres. Saturn has its ring. Earth has a
  cloud layer and a faint atmospheric rim. Every planet has a thin atmospheric rim lit
  from the sun's side.
  - Sizes and distances are compressed for looks, not to scale.
  - Orbital speeds keep their real order (Mercury fastest, Neptune slowest) but are
    compressed so the outer planets visibly move.
  - Each planet spins on its own axis, with a tilt.
- **Orbits.** Thin ellipses, each slightly inclined, drawn as faint glowing lines in the
  accent colour, as in the reference.
- **Deep space.**
  - A Milky Way sky texture on a large inner sphere.
  - A few thousand stars as points, varied in size, brightness and colour temperature.
  - Two or three distant galaxies as faint sprites.
  - A sparse asteroid belt between Mars and Jupiter.

### Controls

- **Pointer:** drag rotates, the wheel or a pinch zooms, and right-drag or a two-finger
  drag pans. Movement eases out with damping.
- **Limits:** zoom between close to the sun and the whole system. The camera stays mostly
  above the orbital plane.
- **Clicking a planet:** the camera flies to it (about 1.2 s) and follows it on its orbit,
  and the planet's name appears beside it. Escape, the close button or clicking empty
  space flies back to the overview.
- **Keyboard and screen readers:** each planet has a real button that follows it on
  screen (projected every frame) and carries its name. Tab moves through the planets in
  order from the sun, and Enter flies to the focused one. The canvas has an accessible
  label. Arrow keys rotate and +/− zoom when the canvas has focus.
- The page is exactly one screen and does not scroll. Wheel and pinch belong to the
  system.

### Interface

- **Top left:** the wordmark "Brama Damuharta". **Top right:** the EN/ID switch. All copy
  lives in `site.ts` as `{ en, id }`.
- **Top centre:** Download CV (primary, filled with the accent) and LinkedIn (quiet), using
  the existing `profiles.cv` and `profiles.linkedin`.
- **Bottom left:** the page title. After the intro, "Welcome to my universe" settles there
  at lead size as the page's `h1`, with "Product designer" under it. *(My call: the
  inspector needs a visible title, and it keeps Brama's line on screen.)*
- **Bottom centre:** the navbar, a solid dark capsule with no blur, holding four links.
  - Home `/`.
  - Exploration `/works` for now.
  - Career `/experience`, still a placeholder.
  - Contact: a new `/contact` placeholder route.
  - *(My call on the targets until those pages are redesigned.)*
  - The tasteskill house rules ban floating pill navigation. Brama asked for exactly this,
    so his instruction wins and a row in CLAUDE.md records it.

### Look (from tasteskill, direction `type-only-statement`, seed 576427914)

- **Type:** Epilogue, the dealt face, self-hosted with `@fontsource`. Display weight 900,
  tracking −0.04em, leading 0.9. Text weight 400 and 500.
- **Colour:**
  - The dealt palette is a pale rose grey, which fights the subject. Following the skill,
    the dealt proportions are kept and the colours are taken from the subject:
    - ground: deep space, near black with a little blue
    - ink: starlight off-white
    - muted: a cool grey
    - accent: sunlight amber, the one warm colour, on the primary button, the active nav
      link and the orbit lines
  - Exact values are set as tokens in `index.css` during the build. They must keep
    `--muted` at 4.5:1 or more on the ground.
- **One button shape:** fully round and flat. No shadows in the interface (the sun's glow
  lives inside the canvas), no gradients in the interface, no glass.
- **Signature move:** the word-by-word masked reveal of the welcome line, followed by the
  camera's arrival.

### Pictures and textures

- Planet, ring and sky maps come from **Solar System Scope** (CC BY 4.0), based on NASA
  imagery, fetched from a mirror on an allowed host. If none is reachable, there are two
  ways out:
  - Brama downloads them into `src/assets/space/`, or
  - temporary procedural textures stand in, and the report says so.
- They are kept at 2k on desktop and 1k on phones, as WebP.
- The credit sits as one small line of text. *(My call on where it sits.)*
- Images are imported, never written as string paths.

### Reduced motion and fallbacks

- **Under `prefers-reduced-motion`:**
  - The welcome line appears at once, with no camera flight.
  - The planets stand still at fixed positions.
  - Planet fly-to becomes an instant cut.
  - Controls still work, without inertia.
- **Without WebGL, or if the scene fails:** a still image of the overview (rendered once
  from the scene and shipped as WebP) with the same interface over it.
- **Performance:**
  - Pixel ratio capped at 2, or 1.5 on phones.
  - Rendering pauses when the tab is hidden.
  - Moderate sphere detail.
  - Antialiasing only where the pixel ratio is 1.

### Code shape

- `src/components/universe/` holds three parts:
  - `scene.ts`: the three.js world, imperative, with `start`, `dispose`, `flyTo` and
    `onFrame`.
  - `Universe.tsx`: mounts the canvas, the planet buttons and the interface.
  - Pure logic in plain `.ts` files with Vitest tests, values worked out by hand: orbit
    positions over time, the compressed size and distance maps, and the intro's word timing.
- three.js is loaded with a dynamic `import()` so the welcome line paints before the scene
  is ready. three.js uses only its own imports (`three`, `three/examples/jsm/controls/OrbitControls`).
- `Home.tsx` renders only the universe. The deck (`src/components/deck/`, never on `main`)
  is removed. The old paper home components stay in the repo, unused, until the other
  pages are redesigned.
- CLAUDE.md gets a row that records the new home direction, the bottom navbar exception
  and the dealt type.

## Left to the builder

- Exact sizes, distances, speeds, colours and timings, tuned by looking at it.
- Whether the starfield twinkles: subtly, or not at all.
- Phone layout of the top buttons and the navbar, as long as everything stays one tap away.
- Planet name label styling.
