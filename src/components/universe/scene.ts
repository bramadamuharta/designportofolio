/**
 * The universe: the sun, the eight planets on their orbits, the asteroid belt,
 * the stars and a few far galaxies, drawn with three.js. Imperative and kept
 * out of React: Universe.tsx creates it, sizes it and listens to it, and every
 * frame runs here.
 */
import { animate, type AnimationPlaybackControls } from 'motion';
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Spherical,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Texture,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { PlanetId } from '@/content/site';
import { ease } from '@/lib/motion';
import {
  dotFragment,
  orbitFragment,
  orbitVertex,
  rimFragment,
  rimVertex,
  starFragment,
  starVertex,
  sunFragment,
  sunVertex,
} from './shaders';
import {
  bodies,
  distanceOf,
  fitCamera,
  isOccluded,
  orbitPosition,
  periodOf,
  SUN_RADIUS,
  type Body,
} from './system';
import { textureUrls, type TextureKey } from './textures';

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
  /** A phone: 1k maps and a lower pixel ratio. */
  coarse: boolean;
  /** Interface colours, read from the CSS tokens by the caller. */
  colours: { orbit: string; sunlight: string };
  onFrame: (screen: Record<BodyId, ScreenPoint>) => void;
  onFocusChange: (id: BodyId | null) => void;
};

export type Universe = {
  /** The intro's camera move, from deep space down to the overview. */
  arrive(skip: boolean): Promise<void>;
  /** Flies to a body and follows it; the latest call wins. */
  flyTo(id: BodyId): void;
  overview(): void;
  resize(width: number, height: number): void;
  dispose(): void;
};

/* The bodies' own colours: their air and the sun's light. Physical colours of
   the things drawn, not interface colours, so they are not CSS tokens. */
const AIR: Partial<Record<PlanetId, number>> = {
  venus: 0xffd9a0, // token-ignore: Venus's sulphur haze
  earth: 0x7fb4ff, // token-ignore: Earth's blue air
  mars: 0xff9a6b, // token-ignore: Mars's dusty air
  jupiter: 0xffe2c0, // token-ignore: Jupiter's upper clouds
  saturn: 0xffe9c4, // token-ignore: Saturn's upper clouds
  uranus: 0xa9f0ff, // token-ignore: Uranus's methane
  neptune: 0x7aa2ff, // token-ignore: Neptune's methane
};
const SUNLIGHT = 0xfff1e0; // token-ignore: the colour of the light the sun casts
const STAR_COLD = new Color(0x9fbcff); // token-ignore: a hot blue-white star
const STAR_WARM = new Color(0xffd2a1); // token-ignore: a cool orange star
const ROCK = 0x8a8276; // token-ignore: the asteroids' grey rock

/** Planets are drawn larger than the model's radius so they read at the overview. */
const PLANET_SCALE = 1.7;
/** The overview: how high above the plane the camera looks down, and how far. */
const ELEVATION = (24 * Math.PI) / 180;
const AZIMUTH = (-28 * Math.PI) / 180;
const OVERVIEW_FRACTION = 0.62;
const FLIGHT = 1.2;
/** The air's halo, as a multiple of the planet's radius. */
const RIM = 1.07;
const ARRIVAL = 1.8;

const ids: ReadonlyArray<BodyId> = ['sun', ...bodies.map((body) => body.id)];

export async function createUniverse(options: UniverseOptions): Promise<Universe> {
  const { canvas, reducedMotion, coarse } = options;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);

  const renderer = new WebGLRenderer({
    canvas,
    antialias: pixelRatio < 1.5,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const maps = await loadMaps(textureUrls(coarse ? '1k' : '2k'), renderer);

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 20000);

  /* Deep space: the Milky Way, the stars, a few galaxies far away. */
  const sky = new Mesh(
    new SphereGeometry(5000, 64, 32),
    new MeshBasicMaterial({ map: maps.sky, side: BackSide, depthWrite: false }),
  );
  (sky.material as MeshBasicMaterial).color.setScalar(0.5);
  scene.add(sky);

  const stars = makeStars(coarse ? 3500 : 6000, pixelRatio);
  scene.add(stars);
  for (const galaxy of makeGalaxies()) scene.add(galaxy);

  /* The sun: a moving surface, a soft glow, the only light. */
  const sunMaterial = new ShaderMaterial({
    uniforms: { map: { value: maps.sun }, time: { value: 0 } },
    vertexShader: sunVertex,
    fragmentShader: sunFragment,
  });
  const sun = new Mesh(new SphereGeometry(SUN_RADIUS, 96, 64), sunMaterial);
  scene.add(sun);
  const glow = new Sprite(
    new SpriteMaterial({
      map: glowTexture(options.colours.sunlight),
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  glow.scale.setScalar(SUN_RADIUS * 9);
  scene.add(glow);
  scene.add(new PointLight(SUNLIGHT, 3.2, 0, 0));
  scene.add(new AmbientLight(SUNLIGHT, 0.07));

  /* The planets, each in a group that carries it round its orbit. */
  type Planet = { body: Body; orbit: Group; spin: Mesh; clouds?: Mesh; radius: number };
  const planets: Planet[] = [];
  const orbitColour = new Color(options.colours.orbit);

  for (const body of bodies) {
    const radius = body.radius * PLANET_SCALE;
    const orbit = new Group();
    const tilt = new Group();
    tilt.rotation.z = body.tilt;
    orbit.add(tilt);

    const spin = new Mesh(
      new SphereGeometry(radius, 64, 48),
      new MeshStandardMaterial({ map: maps[body.id], roughness: 1, metalness: 0 }),
    );
    spin.userData.id = body.id;
    tilt.add(spin);

    const air = AIR[body.id];
    if (air !== undefined) tilt.add(makeRim(radius * RIM, air, body.id === 'earth' ? 0.9 : 0.6));

    let clouds: Mesh | undefined;
    if (body.id === 'earth') {
      clouds = new Mesh(
        new SphereGeometry(radius * 1.012, 64, 48),
        new MeshStandardMaterial({
          alphaMap: maps.clouds,
          transparent: true,
          depthWrite: false,
          roughness: 1,
        }),
      );
      tilt.add(clouds);
    }

    if (body.ring) tilt.add(makeRing(radius, body.ring, maps.ring));

    scene.add(orbit);
    scene.add(makeOrbitLine(body, orbitColour));
    planets.push({ body, orbit, spin, clouds, radius });
  }

  const belt = makeBelt(coarse ? 900 : 1600);
  scene.add(belt);

  /* Looking round: drag to turn, scroll or pinch to zoom, right-drag to pan. */
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !reducedMotion;
  controls.dampingFactor = 0.06;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.8;
  controls.screenSpacePanning = true;
  controls.minDistance = 12;
  controls.maxPolarAngle = 0.47 * Math.PI;
  controls.enabled = false;

  let width = 1;
  let height = 1;
  let overviewDistance = 1;

  const overviewPose = () => {
    const offset = new Vector3().setFromSpherical(
      new Spherical(overviewDistance, Math.PI / 2 - ELEVATION, AZIMUTH),
    );
    return { position: offset, target: new Vector3() };
  };

  /** Where the intro starts: far out and high above, turned a little away. */
  const startPose = () =>
    new Vector3().setFromSpherical(
      new Spherical(overviewDistance * 5.5, Math.PI / 2 - ELEVATION * 2.4, AZIMUTH + 1.1),
    );

  /* Time: frozen under reduced motion, paused with the tab. */
  let t = 0;
  let last = performance.now();
  let frame = 0;
  let focus: BodyId | null = null;
  let flight: AnimationPlaybackControls | null = null;
  let arrived = false;
  const followed = new Vector3();
  const scratch = new Vector3();

  const positionOf = (id: BodyId, out: Vector3) => {
    if (id === 'sun') return out.set(0, 0, 0);
    const planet = planets.find((entry) => entry.body.id === id)!;
    return out.copy(planet.orbit.position);
  };
  const radiusOf = (id: BodyId) =>
    id === 'sun' ? SUN_RADIUS : planets.find((entry) => entry.body.id === id)!.radius;

  const place = (time: number) => {
    for (const planet of planets) {
      const [x, y, z] = orbitPosition(planet.body, time);
      planet.orbit.position.set(x, y, z);
      planet.spin.rotation.y = (2 * Math.PI * time) / planet.body.spin;
      if (planet.clouds) planet.clouds.rotation.y = (2 * Math.PI * time) / (planet.body.spin * 0.8);
    }
    belt.rotation.y = (2 * Math.PI * time) / periodOf(4.6);
    sunMaterial.uniforms.time!.value = time;
    (stars.material as ShaderMaterial).uniforms.time!.value = time;
  };

  const screen = Object.fromEntries(
    ids.map((id) => [id, { x: 0, y: 0, size: 0, visible: false }]),
  ) as Record<BodyId, ScreenPoint>;
  const cameraTuple = () => [camera.position.x, camera.position.y, camera.position.z] as const;

  const project = () => {
    const focal = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
    for (const id of ids) {
      const point = screen[id];
      positionOf(id, scratch);
      const distance = scratch.distanceTo(camera.position);
      const world = [scratch.x, scratch.y, scratch.z] as const;
      scratch.project(camera);
      point.x = ((scratch.x + 1) / 2) * width;
      point.y = ((1 - scratch.y) / 2) * height;
      point.size = (radiusOf(id) / distance) * focal;
      point.visible =
        arrived &&
        scratch.z < 1 &&
        point.x > -20 &&
        point.x < width + 20 &&
        point.y > -20 &&
        point.y < height + 20 &&
        (id === 'sun' || !isOccluded(world, cameraTuple(), SUN_RADIUS));
    }
    options.onFrame(screen);
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!reducedMotion) t += delta;
    place(t);

    // Following a planet: the camera rides along with it.
    if (focus && !flight) {
      positionOf(focus, scratch);
      const step = scratch.clone().sub(followed);
      camera.position.add(step);
      controls.target.add(step);
      followed.copy(scratch);
    }
    sky.position.copy(camera.position);
    controls.update();
    renderer.render(scene, camera);
    project();
  };

  const start = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());
  document.addEventListener('visibilitychange', onVisibility);

  /** Moves the camera and its target together, onto a moving or a still goal. */
  const travel = (
    goal: () => { position: Vector3; target: Vector3 },
    seconds: number,
    curve: readonly [number, number, number, number],
  ) => {
    flight?.stop();
    const from = { position: camera.position.clone(), target: controls.target.clone() };
    const done = () => {
      const end = goal();
      camera.position.copy(end.position);
      controls.target.copy(end.target);
      flight = null;
    };
    if (reducedMotion || seconds === 0) {
      done();
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      flight = animate(0, 1, {
        duration: seconds,
        ease: curve,
        onUpdate: (p) => {
          const end = goal();
          camera.position.lerpVectors(from.position, end.position, p);
          controls.target.lerpVectors(from.target, end.target, p);
        },
        onComplete: () => {
          done();
          resolve();
        },
      });
    });
  };

  /** Where to stand to look at a body: on its sunlit side, a little above. */
  const poseFor = (id: BodyId) => () => {
    const target = positionOf(id, new Vector3());
    const reach = id === 'sun' ? SUN_RADIUS * 5 : radiusOf(id) * (id === 'saturn' ? 9 : 6);
    const toward = id === 'sun' ? camera.position.clone() : target.clone().negate();
    toward.y = 0;
    toward.normalize().applyAxisAngle(new Vector3(0, 1, 0), 0.55);
    toward.y = 0.32;
    toward.normalize();
    return { position: target.clone().add(toward.multiplyScalar(reach)), target };
  };

  const api: Universe = {
    async arrive(skip) {
      const end = overviewPose();
      camera.position.copy(startPose());
      controls.target.set(0, 0, 0);
      if (!skip) await travel(() => end, ARRIVAL, ease.flight);
      else await travel(() => end, 0, ease.flight);
      arrived = true;
      controls.enabled = true;
    },
    flyTo(id) {
      focus = id;
      options.onFocusChange(id);
      controls.minDistance = radiusOf(id) * 1.8;
      void travel(poseFor(id), FLIGHT, ease.flight).then(() => {
        if (focus === id) positionOf(id, followed);
      });
    },
    overview() {
      focus = null;
      options.onFocusChange(null);
      controls.minDistance = 12;
      void travel(overviewPose, FLIGHT, ease.flight);
    },
    resize(w, h) {
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      overviewDistance = fitCamera(camera.aspect).distance * OVERVIEW_FRACTION;
      controls.maxDistance = fitCamera(camera.aspect).distance * 1.6;
    },
    dispose() {
      cancelAnimationFrame(frame);
      flight?.stop();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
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
      renderer.dispose();
    },
  };

  /* A click (not a drag) on a planet flies to it; on empty space, back out. */
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  let down: { x: number; y: number } | null = null;
  const onDown = (event: PointerEvent) => (down = { x: event.clientX, y: event.clientY });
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
    const targets = [sun, ...planets.map((planet) => planet.spin)];
    const hit = raycaster.intersectObjects(targets, false)[0];
    const id = hit ? ((hit.object === sun ? 'sun' : hit.object.userData.id) as BodyId) : null;
    if (id) api.flyTo(id);
    else if (focus) api.overview();
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);

  /* The keyboard, with the canvas focused: arrows turn, + and − zoom. */
  const onKey = (event: KeyboardEvent) => {
    if (!arrived) return;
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
        spherical.phi = Math.max(0.15, spherical.phi - turn);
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
    camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
  };
  canvas.addEventListener('keydown', onKey);

  const box = canvas.getBoundingClientRect();
  api.resize(Math.max(1, box.width), Math.max(1, box.height));
  camera.position.copy(startPose());
  place(0);
  start();
  return api;
}

/* ── The pieces ─────────────────────────────────────────────────────────── */

async function loadMaps(
  urls: Record<TextureKey, string>,
  renderer: WebGLRenderer,
): Promise<Record<TextureKey, Texture>> {
  const loader = new TextureLoader();
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const entries = await Promise.all(
    (Object.entries(urls) as Array<[TextureKey, string]>).map(async ([key, url]) => {
      const texture = await loader.loadAsync(url);
      // The clouds are read as alpha (grey values), every other map is colour.
      if (key !== 'clouds') texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = anisotropy;
      return [key, texture] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<TextureKey, Texture>;
}

function makeRim(radius: number, colour: number, strength: number): Mesh {
  return new Mesh(
    new SphereGeometry(radius, 48, 32),
    new ShaderMaterial({
      uniforms: {
        colour: { value: new Color(colour) },
        strength: { value: strength },
        // How far in from the halo's outer edge the planet's own edge lies.
        reach: { value: Math.sqrt(1 - 1 / RIM ** 2) },
      },
      vertexShader: rimVertex,
      fragmentShader: rimFragment,
      side: BackSide,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
}

/** Saturn's ring: the map runs from the inner edge outward, so its u is the radius. */
function makeRing(radius: number, ring: { inner: number; outer: number }, map: Texture): Mesh {
  const inner = radius * ring.inner;
  const outer = radius * ring.outer;
  const geometry = new RingGeometry(inner, outer, 160, 1);
  const position = geometry.attributes.position as BufferAttribute;
  const uv = geometry.attributes.uv as BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    const r = Math.hypot(position.getX(i), position.getY(i));
    uv.setXY(i, (r - inner) / (outer - inner), 0.5);
  }
  const mesh = new Mesh(
    geometry,
    new MeshStandardMaterial({
      map,
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
      roughness: 1,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function makeOrbitLine(body: Body, colour: Color): LineLoop {
  const points: number[] = [];
  const steps = 256;
  for (let i = 0; i < steps; i++) points.push(...orbitPosition(body, (body.period * i) / steps));
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  return new LineLoop(
    geometry,
    new ShaderMaterial({
      uniforms: { colour: { value: colour }, opacity: { value: 0.4 } },
      vertexShader: orbitVertex,
      fragmentShader: orbitFragment,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
}

/** A seeded random, so the sky is the same on every visit. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeStars(count: number, pixelRatio: number): Points {
  const next = random(7);
  const positions = new Float32Array(count * 3);
  const colours = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const colour = new Color();
  for (let i = 0; i < count; i++) {
    const r = 2000 + next() * 2000;
    const theta = next() * Math.PI * 2;
    const phi = Math.acos(2 * next() - 1);
    positions.set(
      [r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)],
      i * 3,
    );
    // Most stars are faint; a few are bright.
    const bright = Math.pow(next(), 6);
    colour
      .copy(STAR_COLD)
      .lerp(STAR_WARM, next())
      .multiplyScalar(0.45 + bright * 0.9);
    colours.set([colour.r, colour.g, colour.b], i * 3);
    sizes[i] = 0.6 + bright * 1.6 + next() * 0.5;
    phases[i] = next();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colours, 3));
  geometry.setAttribute('size', new BufferAttribute(sizes, 1));
  geometry.setAttribute('phase', new BufferAttribute(phases, 1));
  return new Points(
    geometry,
    new ShaderMaterial({
      uniforms: { time: { value: 0 }, pixelRatio: { value: pixelRatio } },
      vertexShader: starVertex,
      fragmentShader: starFragment,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
}

function makeBelt(count: number): Points {
  const next = random(11);
  const inner = distanceOf(2.2);
  const outer = distanceOf(3.2);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = next() * Math.PI * 2;
    const r = inner + (outer - inner) * (next() + next()) * 0.5;
    positions.set([Math.cos(angle) * r, (next() - 0.5) * 1.4, Math.sin(angle) * r], i * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  const material = new PointsMaterial({
    color: ROCK,
    size: 0.22,
    sizeAttenuation: true,
    transparent: true,
    depthWrite: false,
  });
  // Round rocks rather than square points.
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      dotFragment,
    );
  };
  return new Points(geometry, material);
}

/** A three.js colour as a canvas fill, with an alpha. */
// prettier-ignore
const canvasColour = (c: Color, alpha: number) => `rgb(${Math.round(c.r * 255)} ${Math.round(c.g * 255)} ${Math.round(c.b * 255)} / ${alpha})`; // token-ignore: converts a token or body colour for a canvas

/** A soft round glow, drawn once on a canvas, in the given colour. */
function glowTexture(colour: string): CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  const tone = new Color(colour);
  const css = (alpha: number) => canvasColour(tone, alpha);
  gradient.addColorStop(0, css(0.85));
  gradient.addColorStop(0.18, css(0.35));
  gradient.addColorStop(0.45, css(0.08));
  gradient.addColorStop(1, css(0));
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * A far spiral galaxy, drawn once on a canvas: a bright core and two arms of
 * faint dots. Three of them hang in the sky at different angles.
 */
function makeGalaxies(): Sprite[] {
  const draw = (seed: number, warm: boolean) => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d')!;
    const next = random(seed);
    const centre = size / 2;
    const core = context.createRadialGradient(centre, centre, 0, centre, centre, size * 0.22);
    const tint = warm ? STAR_WARM : STAR_COLD;
    core.addColorStop(0, canvasColour(new Color(1, 1, 1), 0.9));
    core.addColorStop(0.3, canvasColour(tint, 0.35));
    core.addColorStop(1, canvasColour(tint, 0));
    context.fillStyle = core;
    context.fillRect(0, 0, size, size);
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 0; i < 900; i++) {
        const along = next();
        const angle = arm * Math.PI + along * Math.PI * 2.6 + (next() - 0.5) * 0.5;
        const r = 12 + along * size * 0.42;
        const x = centre + Math.cos(angle) * r;
        const y = centre + Math.sin(angle) * r;
        context.fillStyle = canvasColour(tint, 0.25 * (1 - along) + 0.05);
        context.fillRect(x, y, 1.6, 1.6);
      }
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  };

  return [
    { at: [1700, -520, -2600], scale: 520, seed: 3, warm: false, turn: 0.4 },
    { at: [500, -600, -3000], scale: 340, seed: 5, warm: true, turn: -0.9 },
    { at: [900, 1700, 2900], scale: 260, seed: 9, warm: false, turn: 1.3 },
  ].map(({ at, scale, seed, warm, turn }) => {
    const sprite = new Sprite(
      new SpriteMaterial({
        map: draw(seed, warm),
        blending: AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0.55,
        rotation: turn,
      }),
    );
    sprite.position.set(at[0]!, at[1]!, at[2]!);
    // A galaxy seen at an angle: squashed into an ellipse.
    sprite.scale.set(scale, scale * 0.45, 1);
    return sprite;
  });
}
