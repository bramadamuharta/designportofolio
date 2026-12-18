# Solar System Home v2 Implementation Plan

> Executed inline (superpowers:executing-plans) in Brama's own folder. No commits.

**Goal:** Turn the solar system home into a cinematic arrival: a Start exploring button, a
warp through the stars, a low view with the Sun flaring at the top centre and a large Earth in
front on the right, and a glass interface with only three things on it.

**Architecture:** The pure model stays in `system.ts`; everything about the camera (pose, lens
shift, warp, riding with Earth, quality) is a second pure module, `camera.ts`. `scene.ts` keeps
the loop and the controls and gets its objects from `sky.ts`, `bodies.ts` and `dust.ts`. The
picture goes through an `EffectComposer` (render, `UnrealBloomPass`, output with grain).

**Tech stack:** three.js 0.187 + `three/examples/jsm`, React 19, Motion `animate`, Vitest.

**Spec:** Brama's feedback of 2026-12-17 (seven points, quoted in the CLAUDE.md row) on top of
`docs/superpowers/specs/2026-12-17-solar-system-home-design.md`. The feedback wins.

## Global constraints

- No commit, push, branch. Only home files, plus the Contact route for the credit.
- Exact copy: "Welcome to my universe", "Start exploring", "Planet maps: Solar System Scope,
  CC BY 4.0" (on /contact only).
- Orbits: eccentricity 0, inclination 0, thin grey lines (`--orbit`).
- Reduced motion: no warp, no orbiting, straight to the final pose. No WebGL: `overview.webp`,
  rendered again from the new pose.
- Colours and curves are tokens, or carry `token-ignore:` when they are a thing's own colour.
- Phones: 1k maps, fewer stars, dust and rocks, bloom at half size, pixel ratio 1.5 at most, and
  lowered while running when frames are slow.

## Review focus

1. Start exploring pressed before the maps are in: the button says it is loading, then warps.
2. A phone held upright: Earth and the Sun are both inside the narrow frame.
3. Earth leaves the picture because it orbits: the camera rides along while it is near Earth.
4. A click during the warp: it skips to the final pose once, and does not also open a planet.
5. Leaving and coming back to Home: no intro, the scene is disposed and rebuilt cleanly.

### Task 1: The model (`system.ts`)

- [ ] Tests first: `sizeOf(6371) = 3.1`, `sizeOf(69911) ≈ 6.357`, `distanceOf(1) = 126`,
  `distanceOf(30.07) ≈ 429.1`, `periodOf(1) = 480`, every body has eccentricity and inclination 0
  and stays at its distance from the Sun for any t.
- [ ] `sizeOf(km) = 3.1 · (km/6371)^0.3`, `distanceOf(au) = 126 · au^0.36`,
  `periodOf(years) = 480 · √years`, Earth's spin 90 s. `SUN_RADIUS = 7`. Drop the two orbital
  fields and the tests that needed them.

### Task 2: The camera (`camera.ts`, `camera.test.ts`)

- `arrivalPose(aspect, earthAngle): { position: Vec3; lift: number }` — Earth lands at a chosen
  place and size on screen, the Sun straight above the middle.
- `liftAt(elevation, distance)`, `rideShare(distanceToEarth)`,
  `apparentScale(radius, distance)`, `warpAt(seconds)`, `approach(share)`,
  `lowerRatio(ratio, frameMs)`.
- [ ] Tests first, each with values worked out by hand; project Earth back through the pose for
  aspects 1.6 and 0.46.

### Task 3: The scene

- [ ] `sky.ts`: Milky Way and nebula baked once into a texture, dense stars, galaxies.
- [ ] `bodies.ts`: one planet shader (light bent a little toward the viewer, relief, air),
  Earth's clouds, their shade and the sea's glint, Saturn's ring with the planet's shade, the
  Sun with its star rays and lens ghosts, thin grey orbit lines.
- [ ] `dust.ts`: glittering dust, the soft disc, instanced asteroids, the warp's streaks.
- [ ] `scene.ts`: composer, arrive/warp, riding with Earth, quality, the existing controls.

### Task 4: The interface

- [ ] `IntroLine.tsx` + Start exploring; phases `intro → warp → ready`; skip during the warp.
- [ ] Home: two buttons, the system, the navbar; h1 `sr-only`. Glass, thin lines, Big Shoulders.
- [ ] Credit on `/contact`.

### Task 5: Proof

- [ ] Look at 1440×900 and 390×844, the warp frame by frame, reduced motion, no WebGL, keyboard.
- [ ] `overview.webp` again; CLAUDE.md row; format, check, build, taste gate on the build.
