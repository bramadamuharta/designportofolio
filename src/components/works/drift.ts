/**
 * Space behind the works, running: the home page's own sky, stars, Earth and
 * Saturn, seen from one place and always on the move. Earth turns in the lower
 * left corner, Saturn hangs small in the lower right, specks of light drift
 * past, and scrolling through the works is flying: the specks draw out into
 * lines and the stars swing by.
 *
 * Far lighter than the home page: two planets, no bloom, half the pixels.
 */
import {
  ACESFilmicToneMapping,
  Group,
  HalfFloatType,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  type Mesh,
} from 'three';
import { cubicBezier } from 'motion';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { makePlanet, type Planet } from '@/components/universe/bodies';
import { frameGap } from '@/components/universe/camera';
import { makeStreaks } from '@/components/universe/dust';
import { loadMaps } from '@/components/universe/maps';
import { makeOutput } from '@/components/universe/output';
import { makeGalaxies, makeSky, makeStars } from '@/components/universe/sky';
import { bodies } from '@/components/universe/system';
import { textureUrls, type TextureKey } from '@/components/universe/textures';
import { ease } from '@/lib/motion';
import { outward, stepGone } from './arrive';
import { routePlace } from './route';
import type { PlanetId } from '@/content/site';

export type Drift = {
  /** Flies on by this many heights of the screen; below zero, back. */
  push(screens: number): void;
  /** Swings the sky along with a globe turned this far, far behind it. */
  look(yaw: number, pitch: number): void;
  /**
   * Only the Milky Way and the stars, no planets: behind the Exploration globe
   * (Brama, 2026-12-18), where only slivers show, so at rest it goes slower too.
   * The planets fly off the screen, or come back in from outside it; `now`
   * puts them there at once (when the page opens).
   */
  bare(on: boolean, now?: boolean): void;
  /**
   * How far down the page the visitor has read, and how far there is to read,
   * in screens: on a page with a route, the planets along it pass by. `stops`
   * puts each planet beside its own part of the page (a case study's chapters).
   */
  travel(screens: number, total: number, stops?: readonly number[]): void;
  resize(width: number, height: number): void;
  dispose(): void;
};

const FOV = 40;
const SLOPE = Math.tan((FOV * Math.PI) / 360);
/** The most pixels a frame is drawn with: a backdrop, mostly behind the cards. */
const PIXELS = 1_000_000;
/**
 * Behind the globe only its corners show, soft sky and points of stars: drawn
 * with far fewer pixels, and never past 30 frames a second, even while the globe
 * is turned (it was half the page's GPU time while dragging, 2026-12-18).
 */
const COVERED = { pixels: 350_000, gap: 33, rest: 66 } as const;
/** Where the camera stands; the planets' light comes from the origin, up on the right. */
const EYE = new Vector3(-96, -44, -10);

/**
 * Where each planet stands on the screen (−1 to 1 across and up), and how large:
 * its radius, in half heights of the screen. An upright one has no room for Saturn.
 */
const PLACES = {
  earth: { wide: [-0.97, -0.98], tall: [-1.1, -1.12], size: 0.62, tallSize: 0.42 },
  saturn: { wide: [0.83, -0.78], tall: null, size: 0.075, tallSize: 0 },
} as const;

/**
 * Planets met one after another down a page (About, Brama 2026-12-18), in the
 * order they come, each with its radius at its stop in half-heights.
 */
export type Route = ReadonlyArray<{ id: PlanetId; size: number; side?: 1 | -1 }>;

export async function createDrift(
  canvas: HTMLCanvasElement,
  coarse: boolean,
  route: Route = [],
): Promise<Drift> {
  const ratioFor = (width: number, height: number) =>
    Math.min(
      window.devicePixelRatio || 1,
      1.5,
      Math.sqrt((low ? COVERED.pixels : PIXELS) / (width * height)),
    );
  const renderer = new WebGLRenderer({ canvas, powerPreference: 'low-power' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const corner = route.length === 0;
  const ids: readonly PlanetId[] = corner ? ['earth', 'saturn'] : route.map(({ id }) => id);
  const { sky: skyUrl, ...sharp } = textureUrls(coarse ? '1k' : '2k');
  // Planets met on the way are never as large as the corner's Earth: the small maps do.
  const own = corner ? sharp : textureUrls('1k');
  const wanted: Partial<Record<TextureKey, string>> = { sky: skyUrl };
  for (const id of ids) wanted[id] = own[id];
  if (ids.includes('earth')) wanted.clouds = own.clouds;
  if (ids.includes('saturn')) wanted.ring = own.ring;
  const maps = await loadMaps(wanted as Record<TextureKey, string>, renderer);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 20000);
  camera.position.copy(EYE);
  scene.add(camera);

  const sky = makeSky(renderer, maps.sky, coarse);
  const stars = makeStars(coarse ? 6000 : 16000, 1);
  const heavens = new Group();
  heavens.add(sky.mesh, stars.points, ...makeGalaxies());
  heavens.position.copy(EYE);
  scene.add(heavens);

  const planets = ids.map((id, i) => {
    const body = bodies.find((one) => one.id === id)!;
    const planet: Planet = makePlanet(body, maps, coarse ? [64, 40] : [96, 64]);
    scene.add(planet.orbit);
    return { planet, i, id };
  });
  /** Down the page: how far has been read, how far the planets have followed, and the length. */
  const journey = { asked: 0, at: 0, total: 1, stops: [] as readonly number[] };

  /** Where a planet stands on the screen and how large, or nothing while it is away. */
  const spotOf = ({ i, id }: (typeof planets)[number], out: number) => {
    const wide = width > height;
    if (!corner) {
      const place = routePlace({
        i,
        count: planets.length,
        travelled: journey.at,
        total: journey.total,
        size: route[i]!.size,
        wide,
        // Fewer chapters than planets: those left over stay away.
        stop: journey.stops.length ? (journey.stops[i] ?? null) : undefined,
        side: route[i]!.side,
      });
      return place.shown ? place : null;
    }
    const place = PLACES[id as keyof typeof PLACES];
    const spot = wide ? place.wide : place.tall;
    if (!spot || gone >= 1) return null;
    const [x, y] = outward(spot, out);
    return { x, y, size: wide ? place.size : place.tallSize };
  };

  const streaks = makeStreaks(coarse ? 260 : 520);
  camera.add(streaks.mesh);

  const composer = new EffectComposer(
    renderer,
    new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 2 }),
  );
  composer.addPass(new RenderPass(scene, camera));
  const output = makeOutput();
  composer.addPass(output.pass);

  let width = 1;
  let height = 1;
  let t = 0;
  let last = performance.now();
  let frame = 0;
  /** Scrolling not flown yet, in heights of the screen. */
  let pull = 0;
  /** How far has been flown, and how fast it is going now. */
  let flown = 0;
  let speed = 0;
  /** How far the globe in front has been turned, and how far the sky has followed. */
  const asked = { yaw: 0, pitch: 0 };
  const turned = { yaw: 0, pitch: 0 };
  /** Behind a globe only slivers of it show: no planets, and slower at rest. */
  let covered = false;
  /** How far the planets have gone off the screen, 0 to 1, at an even pace. */
  let gone = 0;
  /** Drawn with the few pixels behind the globe: only once the planets are out. */
  let low = false;
  /**
   * The pages' flight curve, run either way: they leave slowly and speed off,
   * and come in from outside to settle long into their places.
   */
  const settle = cubicBezier(...ease.flight);

  const draw = () => {
    const out = settle(gone);
    for (const entry of planets) {
      const { planet } = entry;
      const spot = spotOf(entry, out);
      planet.orbit.visible = spot !== null;
      if (!spot) continue;
      const { x, y, size } = spot;
      const away = planet.radius / (size * SLOPE);
      // They rise and sink a little with the flight, the nearer one more.
      const bob = Math.max(-1, Math.min(1, speed * 0.35)) * size * 0.5;
      planet.orbit.position.set(
        EYE.x + x * away * SLOPE * (width / height),
        EYE.y + (y + bob) * away * SLOPE,
        EYE.z - away,
      );
      planet.spin.rotation.y = 1.2 + (2 * Math.PI * t) / Math.abs(planet.body.spin);
      if (planet.drift) planet.drift.value = -t / 700;
    }
    stars.uniforms.time!.value = t;
    // The whole sky turns slowly by itself, and swings with the flight.
    heavens.rotation.set(
      flown * 0.045 + turned.pitch * 0.3,
      t * 0.006 + turned.yaw * 0.3,
      Math.sin(t / 23) * 0.02,
    );
    camera.rotation.set(Math.sin(t / 13) * 0.006, Math.sin(t / 17) * 0.01, 0);

    const rush = Math.min(1, Math.abs(speed) / 3);
    streaks.uniforms.travel!.value = t * 7 + flown * 60;
    streaks.uniforms.stretch!.value = 0.08 + 26 * rush * rush;
    streaks.uniforms.strength!.value = 0.5 + 0.7 * rush;
    output.warp.value = rush * 0.4;
    output.seed.value = Math.floor(t * 20) % 97;
    composer.render();
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const busy =
      Math.abs(pull) > 0.002 ||
      Math.abs(speed) > 0.02 ||
      Math.abs(asked.yaw - turned.yaw) + Math.abs(asked.pitch - turned.pitch) > 0.02 ||
      gone !== (covered ? 1 : 0) ||
      Math.abs(journey.asked - journey.at) > 0.002;
    const gap = frameGap({ busy, focused: document.hasFocus() });
    const least = low ? (busy ? COVERED.gap : COVERED.rest) : 0;
    if (now - last < Math.max(gap, least) - 4) return;
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    t += delta;
    const follow = 1 - Math.exp(-delta * 9);
    turned.yaw += (asked.yaw - turned.yaw) * follow;
    turned.pitch += (asked.pitch - turned.pitch) * follow;
    const step = pull * (1 - Math.exp(-delta * 5));
    pull -= step;
    flown += step;
    speed += (step / Math.max(delta, 0.001) - speed) * (1 - Math.exp(-delta * 8));
    gone = stepGone(gone, covered ? 1 : 0, delta);
    journey.at += (journey.asked - journey.at) * (1 - Math.exp(-delta * 10));
    lower(covered && gone === 1);
    draw();
  };
  const start = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());
  document.addEventListener('visibilitychange', onVisibility);

  const lower = (on: boolean) => {
    if (on === low) return;
    low = on;
    resize(width, height);
  };
  const resize = (w: number, h: number) => {
    width = w;
    height = h;
    const ratio = ratioFor(w, h);
    renderer.setPixelRatio(ratio);
    composer.setPixelRatio(ratio);
    stars.uniforms.pixelRatio!.value = ratio;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    (streaks.uniforms.screen!.value as Vector2).set(w / 2, h / 2);
  };

  resize(Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight));
  await renderer.compileAsync(scene, camera);
  draw();
  start();

  return {
    push: (screens) => (pull += screens),
    look(yaw, pitch) {
      Object.assign(asked, { yaw, pitch });
    },
    travel(screens, total, stops = []) {
      journey.asked = screens;
      journey.total = Math.max(1, total);
      journey.stops = stops;
    },
    bare(on, now = false) {
      covered = on;
      if (now) {
        gone = on ? 1 : 0;
        lower(on);
      }
      draw();
    },
    resize,
    dispose() {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', onVisibility);
      scene.traverse((object) => {
        const mesh = object as Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });
      for (const texture of Object.values(maps)) texture.dispose();
      sky.dispose();
      output.pass.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
