/**
 * The universe, running: it puts the pieces together (sky.ts, bodies.ts,
 * dust.ts), flies the camera by the numbers in camera.ts, and draws every
 * frame through a bloom. Imperative and kept out of React: Universe.tsx
 * creates it, sizes it and listens to it.
 */
import { animate, type AnimationPlaybackControls } from 'motion';
import {
  ACESFilmicToneMapping,
  HalfFloatType,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Spherical,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  type Mesh,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { PlanetId } from '@/content/site';
import { ease } from '@/lib/motion';
import { makeOrbits, makePlanet, makeSun, type Planet } from './bodies';
import {
  apparentScale,
  approach,
  arrivalPose,
  FOV,
  frameGap,
  liftAt,
  nextQuality,
  rideShare,
  startRatio,
  WARP_SECONDS,
  warpAt,
  type Quality,
} from './camera';
import { makeDisc, makeDust, makeRocks, makeStreaks } from './dust';
import { loadMaps } from './maps';
import { makeOutput } from './output';
import { makeGalaxies, makeSky, makeStars } from './sky';
import { bodies, isOccluded, orbitAngle, orbitPosition, SUN_RADIUS } from './system';
import { textureUrls } from './textures';
import { swipeTurn, wheelKind } from './wheel';

export type BodyId = PlanetId | 'sun';

export type ScreenPoint = {
  x: number;
  y: number;
  /** The body's apparent radius on screen, in CSS pixels. */
  size: number;
  visible: boolean;
};

export type UniverseOptions = {
  canvas: HTMLCanvasElement;
  reducedMotion: boolean;
  /** A phone: smaller maps, fewer stars and grains, a lower pixel ratio. */
  coarse: boolean;
  /** Interface colours, read from the CSS tokens by the caller. */
  colours: { orbit: string; sunlight: string };
  onFrame: (screen: Record<BodyId, ScreenPoint>) => void;
  onFocusChange: (id: BodyId | null) => void;
  /** The visitor starts, or has finished, turning or zooming the system. */
  onMoving: (moving: boolean) => void;
};

export type Universe = {
  /** Flies through the stars down to the arrival view. */
  warp(): Promise<void>;
  /** Stands at the arrival view at once; cuts a warp short. */
  arrive(): void;
  /** Flies to a body and follows it; the latest call wins. */
  flyTo(id: BodyId): void;
  overview(): void;
  resize(width: number, height: number): void;
  dispose(): void;
};

type View = {
  position: Vector3;
  target: Vector3;
  /** The lens shift, in half screens: which way the target is slid off the middle. */
  shift: Vector2;
};

const FLIGHT = 1.8;
/** How much wider the lens opens at full speed, degrees. */
const RUSH = 42;
/** How far out the visitor may pull. */
const REACH = 1400;
const UP = new Vector3(0, 1, 0);
const ORIGIN = new Vector3();

const ids: ReadonlyArray<BodyId> = ['sun', ...bodies.map((body) => body.id)];

export async function createUniverse(options: UniverseOptions): Promise<Universe> {
  const { canvas, reducedMotion, coarse } = options;
  const ratioFor = () =>
    startRatio(canvas.clientWidth || 1, canvas.clientHeight || 1, window.devicePixelRatio || 1);
  let quality: Quality = { ratio: ratioFor(), settled: false };

  const renderer = new WebGLRenderer({ canvas });
  renderer.setPixelRatio(quality.ratio);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const maps = await loadMaps(textureUrls(coarse ? '1k' : '2k'), renderer);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 20000);
  scene.add(camera);

  /* Behind everything, carried with the camera so it never comes nearer. */
  const sky = makeSky(renderer, maps.sky, coarse);
  const stars = makeStars(coarse ? 9000 : 24000, quality.ratio);
  const backdrop = [sky.mesh, stars.points, ...makeGalaxies()];
  const offsets = backdrop.map((object) => object.position.clone());
  scene.add(...backdrop);

  /* The Sun and the planets on their circles. */
  const sun = makeSun(maps.sun, options.colours.sunlight);
  scene.add(sun.sphere, sun.star, sun.ghosts);
  const planets = bodies.map((body) => makePlanet(body, maps, coarse ? [64, 40] : [96, 64]));
  const planetOf = (id: PlanetId): Planet => planets.find((planet) => planet.body.id === id)!;
  const earth = planetOf('earth');
  for (const planet of planets) scene.add(planet.orbit);
  const orbits = makeOrbits(bodies, options.colours.orbit);
  const orbitOpacity = orbits.opacity.value;
  scene.add(orbits.group);

  /* Between them: haze, glitter, rocks. And the warp's stars, before the lens. */
  const disc = makeDisc();
  const dust = makeDust(coarse ? 7000 : 22000, quality.ratio);
  const rocks = makeRocks(coarse ? 260 : 700);
  const streaks = makeStreaks(coarse ? 500 : 1300);
  scene.add(disc.mesh, dust.points, rocks.mesh);
  camera.add(streaks.mesh);

  /* Drawn into a half-float picture, bloomed, then brought to the screen. */
  const composer = new EffectComposer(
    renderer,
    new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 2 }),
  );
  composer.setPixelRatio(quality.ratio);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.2, 0.55, 1.15);
  // Bloomed at half the size: a soft glow does not show it, and it is the dearest step.
  const full = bloom.setSize.bind(bloom);
  bloom.setSize = (w, h) => full(w / 2, h / 2);
  composer.addPass(bloom);
  const output = makeOutput();
  composer.addPass(output.pass);

  /* Looking round: drag to turn, scroll or pinch to zoom, right-drag to pan. */
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !reducedMotion;
  controls.dampingFactor = 0.05;
  controls.rotateSpeed = 0.5;
  controls.zoomSpeed = 0.8;
  controls.screenSpacePanning = true;
  controls.minPolarAngle = 0.06 * Math.PI;
  controls.maxPolarAngle = 0.94 * Math.PI;
  controls.enabled = false;

  let width = 1;
  let height = 1;

  /* Time: frozen under reduced motion, paused with the tab. */
  let t = 0;
  let last = performance.now();
  let frame = 0;
  let focus: BodyId | null = null;
  let flight: AnimationPlaybackControls | null = null;
  let warping: { at: number; done: () => void } | null = null;
  let arrived = false;
  let touched = false;
  let speed = 0;
  let travel = 0;
  const shift = new Vector2();
  const followed = new Vector3();
  const scratch = new Vector3();
  const line = new Vector3();

  const positionOf = (id: BodyId, out: Vector3) =>
    id === 'sun' ? out.set(0, 0, 0) : out.copy(planetOf(id).orbit.position);
  const radiusOf = (id: BodyId) => (id === 'sun' ? SUN_RADIUS : planetOf(id).radius);

  /** The arrival, composed on where Earth is right now. */
  const home = (): View => {
    const pose = arrivalPose(width / height, orbitAngle(earth.body, t));
    return {
      position: new Vector3(...pose.position),
      target: new Vector3(),
      shift: new Vector2(0, pose.lift),
    };
  };
  /** On the way in: out along the line of sight and a little above it. */
  const inbound = (share: number): View => {
    const view = home();
    line.copy(view.position).normalize();
    line.y += 0.16;
    view.position.addScaledVector(line.normalize(), approach(share));
    // Until the start the Sun is one bright star over the welcome line.
    view.shift.y += 0.3 * (1 - share);
    return view;
  };
  const stand = (view: View) => {
    camera.position.copy(view.position);
    controls.target.copy(view.target);
    shift.copy(view.shift);
  };
  controls.minDistance = SUN_RADIUS * 2;

  const place = () => {
    for (const planet of planets) {
      planet.orbit.position.set(...orbitPosition(planet.body, t));
      planet.spin.rotation.y = (2 * Math.PI * t) / planet.body.spin;
    }
    // The clouds turn a little faster than the ground.
    if (earth.drift) earth.drift.value = -t / 1400;
    sun.surface.time!.value = t;
    sun.flare.time!.value = t;
    stars.uniforms.time!.value = t;
    dust.uniforms.time!.value = t;
    disc.uniforms.time!.value = t;
    rocks.uniforms.time!.value = t;
    // The rocks keep Earth's pace, so the ones in front stay in front.
    rocks.mesh.rotation.y = -(2 * Math.PI * t) / (earth.body.period * 1.12);
  };

  /** Slides the picture so the target sits off the middle, as far as the view calls for. */
  const aimLens = () => {
    const offset = line.copy(camera.position).sub(controls.target);
    const distance = offset.length();
    const keep = focus || !arrived ? 1 : liftAt(Math.asin(offset.y / distance), distance);
    camera.fov = FOV + RUSH * speed;
    // Positive y moves the window down, which moves what it shows up.
    camera.setViewOffset(
      width,
      height,
      (-shift.x * width) / 2,
      (shift.y * keep * height) / 2,
      width,
      height,
    );
  };

  /** Far bodies swell, the Sun's star is sized and dimmed, distant dust fades. */
  const dress = () => {
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    for (const planet of planets) {
      const distance = planet.orbit.position.distanceTo(camera.position);
      planet.orbit.scale.setScalar(apparentScale(planet.radius, distance));
    }
    const away = camera.position.length();
    const sunScale = apparentScale(SUN_RADIUS, away);
    sun.sphere.scale.setScalar(sunScale);

    const half = (SUN_RADIUS * sunScale) / away;
    let seen = 1;
    line.copy(camera.position).negate().normalize();
    for (const planet of planets) {
      const to = scratch.copy(planet.orbit.position).sub(camera.position);
      const distance = to.length();
      if (distance > away) continue;
      const apart = Math.acos(Math.min(1, Math.max(-1, to.dot(line) / distance)));
      const wide = (planet.radius * planet.orbit.scale.x) / distance;
      seen = Math.min(seen, Math.max(0, Math.min(1, (apart - wide + half) / (2 * half))));
    }
    scratch.set(0, 0, 0).project(camera);
    const ahead = scratch.z < 1;
    const onScreen = Math.max(Math.abs(scratch.x), Math.abs(scratch.y));
    const size = half / tan;
    const reach = Math.min(2.4, Math.max(0.14, size * 8));
    // Close up the glare gives way, and the Sun's own boiling face shows.
    const close = Math.min(1, Math.max(0, (size - 0.16) / 0.2));
    const near = 1 - 0.82 * close;
    // Even from afar it is a golden face rather than a white lamp: easy on the eyes.
    sun.surface.heat!.value = 0.5 - 0.18 * close;
    sun.flare.lamp!.value = 0.3 * (1 - close);
    sun.star.visible = ahead;
    sun.flare.reach!.value = reach;
    sun.flare.disc!.value = size / reach;
    sun.flare.strength!.value = seen * near;
    sun.ghosts.visible = ahead && onScreen < 1.1;
    (sun.lens.sun!.value as Vector2).set(scratch.x, scratch.y);
    sun.lens.strength!.value =
      seen * near * (1 - speed) * Math.max(0, 1.1 - onScreen) * (arrived ? 0.6 : 0.4);

    orbits.opacity.value = orbitOpacity * Math.max(0, Math.min(1, (3200 - away) / 2000));
    orbits.group.visible = away < 3200;
    dust.uniforms.focal!.value = height / 2 / tan;
    stars.uniforms.strength!.value = 1 - 0.8 * speed;
  };

  const screen = Object.fromEntries(
    ids.map((id) => [id, { x: 0, y: 0, size: 0, visible: false }]),
  ) as Record<BodyId, ScreenPoint>;

  const project = () => {
    const focal = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
    const eye = [camera.position.x, camera.position.y, camera.position.z] as const;
    for (const id of ids) {
      const point = screen[id];
      positionOf(id, scratch);
      const distance = scratch.distanceTo(camera.position);
      const world = [scratch.x, scratch.y, scratch.z] as const;
      const scale = id === 'sun' ? sun.sphere.scale.x : planetOf(id).orbit.scale.x;
      scratch.project(camera);
      // Behind the camera a point comes out mirrored; turn it back, so it
      // lies off the edge it would come in from.
      const side = scratch.z < 1 ? 1 : -50;
      point.x = ((side * scratch.x + 1) / 2) * width;
      point.y = ((1 - side * scratch.y) / 2) * height;
      point.size = ((radiusOf(id) * scale) / distance) * focal;
      point.visible =
        arrived &&
        scratch.z < 1 &&
        point.x > -20 &&
        point.x < width + 20 &&
        point.y > -20 &&
        point.y < height + 20 &&
        (id === 'sun' || !isOccluded(world, eye, SUN_RADIUS));
    }
    options.onFrame(screen);
  };

  /* Slow frames give up sharpness (camera.ts decides); judged 50 at a time. */
  let counted = 0;
  let spent = 0;
  const sharpen = (ratio: number) => {
    renderer.setPixelRatio(ratio);
    composer.setPixelRatio(ratio);
    stars.uniforms.pixelRatio!.value = ratio;
    dust.uniforms.pixelRatio!.value = ratio;
  };
  const judge = (frameMs: number) => {
    if (!arrived || quality.settled || frameMs > 200) return;
    spent += frameMs;
    if (++counted < 50) return;
    const next = nextQuality(quality, spent / counted);
    counted = spent = 0;
    if (next.ratio !== quality.ratio) sharpen(next.ratio);
    quality = next;
  };

  /* The full rate only while the picture moves for the visitor (camera.ts: frameGap). */
  let held = false;
  let busyUntil = 0;
  let wasBusy = false;
  const stir = () => (busyUntil = performance.now() + 1500);

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const busy = warping !== null || flight !== null || held || now < busyUntil;
    // Frames come on the screen's own beat: one a little early is on time.
    if (now - last < frameGap({ busy, focused: document.hasFocus() }) - 4) return;
    // A frame held back on purpose is not a slow one.
    if (busy && wasBusy) judge(now - last);
    wasBusy = busy;
    const delta = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (!reducedMotion) t += delta;
    place();

    if (warping) {
      warping.at += delta;
      const step = warpAt(warping.at);
      speed = step.speed;
      stand(inbound(step.share));
      if (warping.at >= WARP_SECONDS) api.arrive();
    } else if (!arrived) {
      // Waiting in deep space for Start exploring.
      stand(inbound(0));
    } else if (!flight) {
      if (focus) {
        // Following a planet: the camera goes where it goes.
        positionOf(focus, scratch);
        line.copy(scratch).sub(followed);
        camera.position.add(line);
        controls.target.add(line);
        followed.copy(scratch);
      } else {
        // Riding along with Earth while it is near.
        const share = rideShare(camera.position.distanceTo(earth.orbit.position));
        const turn = reducedMotion ? 0 : (-2 * Math.PI * delta * share) / earth.body.period;
        camera.position.applyAxisAngle(UP, turn);
        controls.target.applyAxisAngle(UP, turn);
      }
    }

    // Before the start a few stars drift by; at full speed they are lines.
    const idle = arrived ? 0 : 1;
    travel += (arrived ? 0 : 5 + 780 * speed * speed) * delta;
    streaks.mesh.visible = !arrived && !reducedMotion;
    streaks.uniforms.travel!.value = travel;
    streaks.uniforms.stretch!.value = 0.05 + 110 * speed * speed;
    streaks.uniforms.strength!.value = idle * Math.min(1, speed * 3) * 1.25;
    output.warp.value = speed;
    output.seed.value = reducedMotion ? 0 : Math.floor(now / 50) % 97;

    aimLens();
    controls.update();
    backdrop.forEach((object, i) => object.position.copy(camera.position).add(offsets[i]!));
    camera.updateMatrixWorld();
    dress();
    composer.render(delta);
    project();
  };

  const start = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());
  document.addEventListener('visibilitychange', onVisibility);

  /** Moves the camera, its target and the lens together, onto a moving or a still goal. */
  const fly = (goal: () => View) => {
    flight?.stop();
    flight = null;
    if (reducedMotion) {
      stand(goal());
      return Promise.resolve();
    }
    const from = {
      position: camera.position.clone(),
      target: controls.target.clone(),
      shift: shift.clone(),
    };
    // A long flight arcs over the plane, so it never cuts through the Sun.
    const arc = from.position.distanceTo(goal().position) * 0.14;
    return new Promise<void>((resolve) => {
      flight = animate(0, 1, {
        duration: FLIGHT,
        ease: ease.flight,
        onUpdate: (p) => {
          const end = goal();
          camera.position.lerpVectors(from.position, end.position, p);
          camera.position.y += Math.sin(Math.PI * p) * arc;
          controls.target.lerpVectors(from.target, end.target, p);
          shift.lerpVectors(from.shift, end.shift, p);
        },
        onComplete: () => {
          stand(goal());
          flight = null;
          resolve();
        },
      });
    });
  };

  /** Where to stand to look at a body: to the side of its light, a little above. */
  const viewOf = (id: BodyId) => (): View => {
    const target = positionOf(id, new Vector3());
    const reach = radiusOf(id) * (id === 'sun' ? 7 : id === 'saturn' ? 8.5 : 5.5);
    const toward = id === 'sun' ? home().position : target.clone().negate();
    toward.y = 0;
    toward.normalize().applyAxisAngle(UP, id === 'sun' ? 0 : 0.95);
    toward.y = 0.24;
    toward.normalize();
    // Beside its name on a wide screen, above it on a narrow one.
    const wide = width / height > 1;
    return {
      position: target.clone().addScaledVector(toward, reach * (wide ? 1 : 1.7)),
      target,
      shift: wide ? new Vector2(0.28, 0.04) : new Vector2(0, 0.22),
    };
  };

  const api: Universe = {
    warp() {
      if (arrived) return Promise.resolve();
      return new Promise<void>((done) => (warping = { at: 0, done }));
    },
    arrive() {
      const done = warping?.done;
      warping = null;
      speed = 0;
      stand(home());
      arrived = true;
      controls.maxDistance = REACH;
      controls.enabled = true;
      stir();
      done?.();
    },
    flyTo(id) {
      if (!arrived) return;
      focus = id;
      options.onFocusChange(id);
      controls.minDistance = radiusOf(id) * 1.8;
      void fly(viewOf(id)).then(() => {
        if (focus === id) positionOf(id, followed);
      });
    },
    overview() {
      focus = null;
      touched = false;
      options.onFocusChange(null);
      controls.minDistance = SUN_RADIUS * 2;
      void fly(home);
    },
    resize(w, h) {
      width = w;
      height = h;
      // A window made larger keeps to the same number of pixels.
      const ratio = Math.min(quality.ratio, ratioFor());
      if (ratio !== quality.ratio) {
        quality = { ...quality, ratio };
        sharpen(ratio);
      }
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      camera.aspect = w / h;
      sun.flare.aspect!.value = w / h;
      sun.lens.aspect!.value = w / h;
      (streaks.uniforms.screen!.value as Vector2).set(w / 2, h / 2);
      // Turning a phone composes the arrival again, unless the visitor has moved.
      if (arrived && !touched && !focus && !flight) stand(home());
    },
    dispose() {
      cancelAnimationFrame(frame);
      flight?.stop();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointermove', onDrag);
      canvas.removeEventListener('wheel', onZoom);
      canvas.removeEventListener('wheel', onSwipe, { capture: true });
      clearTimeout(settling);
      canvas.removeEventListener('keydown', onKey);
      controls.dispose();
      scene.traverse((object) => {
        const mesh = object as Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });
      for (const texture of Object.values(maps)) texture.dispose();
      sky.dispose();
      disc.dispose();
      bloom.dispose();
      output.pass.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };

  /* A click (not a drag) on a planet flies to it; on empty space, back out. */
  controls.addEventListener('start', () => (touched = held = true));
  controls.addEventListener('end', () => {
    held = false;
    stir();
    if (moving) settle();
  });
  /* Moving from the first real drag or zoom (a click is neither) until a moment
     after the last, so a run of wheel steps counts as one. */
  let moving = false;
  let settling = 0;
  const move = () => {
    clearTimeout(settling);
    if (!moving) options.onMoving((moving = true));
  };
  const settle = () => {
    clearTimeout(settling);
    settling = window.setTimeout(() => options.onMoving((moving = false)), 1500);
  };
  const onDrag = (event: PointerEvent) => {
    if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 5) move();
  };
  const onZoom = () => {
    if (!arrived) return;
    move();
    settle();
  };
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  let down: { x: number; y: number } | null = null;
  // The press that cuts the warp short is not also a click on a planet.
  const onDown = (event: PointerEvent) =>
    (down = arrived ? { x: event.clientX, y: event.clientY } : null);
  /** A finger is wider than a far planet: one close by counts as hit too. */
  const nearest = (x: number, y: number): BodyId | null => {
    const gap = (id: BodyId) => Math.hypot(screen[id].x - x, screen[id].y - y);
    const close = ids.filter((id) => id !== focus && screen[id].visible && gap(id) < 24);
    return close.sort((a, b) => gap(a) - gap(b))[0] ?? null;
  };
  const onUp = (event: PointerEvent) => {
    if (!down || !arrived) return;
    const moved = Math.hypot(event.clientX - down.x, event.clientY - down.y);
    down = null;
    if (moved > 5 || event.button !== 0) return;
    const box = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      -((event.clientY - box.top) / box.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const targets = [sun.sphere, ...planets.map((planet) => planet.spin)];
    const hit = raycaster.intersectObjects(targets, false)[0];
    const id = hit
      ? ((hit.object === sun.sphere ? 'sun' : hit.object.userData.id) as BodyId)
      : nearest(event.clientX - box.left, event.clientY - box.top);
    if (id === null) {
      if (focus) api.overview();
    } else if (id !== focus) api.flyTo(id);
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointermove', onDrag);
  canvas.addEventListener('wheel', onZoom, { passive: true });

  /* Two fingers swiped on a trackpad turn the system, as a drag does; only a
     pinch or a mouse's wheel reaches the controls' zoom (Brama, 2026-12-18).
     Caught first, before the controls see it. */
  const onSwipe = (event: WheelEvent) => {
    if (wheelKind(event) !== 'turn') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!arrived || flight) return;
    const turn = swipeTurn(event.deltaX, event.deltaY, canvas.clientHeight || 1);
    const offset = camera.position.clone().sub(controls.target);
    const spherical = new Spherical().setFromVector3(offset);
    spherical.theta += turn.theta;
    spherical.phi = Math.min(
      controls.maxPolarAngle,
      Math.max(controls.minPolarAngle, spherical.phi + turn.phi),
    );
    touched = true;
    stir();
    move();
    settle();
    camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
  };
  canvas.addEventListener('wheel', onSwipe, { capture: true, passive: false });

  /* The keyboard, with the canvas focused: arrows turn, + and − zoom. */
  const onKey = (event: KeyboardEvent) => {
    if (!arrived || flight) return;
    const offset = camera.position.clone().sub(controls.target);
    const spherical = new Spherical().setFromVector3(offset);
    const turn = 0.12;
    switch (event.key) {
      case 'ArrowLeft':
        spherical.theta -= turn;
        break;
      case 'ArrowRight':
        spherical.theta += turn;
        break;
      case 'ArrowUp':
        spherical.phi = Math.max(controls.minPolarAngle, spherical.phi - turn);
        break;
      case 'ArrowDown':
        spherical.phi = Math.min(controls.maxPolarAngle, spherical.phi + turn);
        break;
      case '+':
      case '=':
        spherical.radius = Math.max(controls.minDistance, spherical.radius * 0.85);
        break;
      case '-':
      case '_':
        spherical.radius = Math.min(controls.maxDistance, spherical.radius / 0.85);
        break;
      default:
        return;
    }
    event.preventDefault();
    touched = true;
    stir();
    move();
    settle();
    camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
  };
  canvas.addEventListener('keydown', onKey);

  const box = canvas.getBoundingClientRect();
  api.resize(Math.max(1, box.width), Math.max(1, box.height));
  place();
  stand(inbound(0));
  camera.lookAt(ORIGIN);
  // Every shader is ready before the first frame, so the warp does not stutter.
  await renderer.compileAsync(scene, camera);
  start();
  return api;
}
