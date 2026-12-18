/** The Sun, the planets and their orbits. */
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LineLoop,
  Mesh,
  PlaneGeometry,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  type Texture,
} from 'three';
import type { PlanetId } from '@/content/site';
import {
  airFragment,
  airVertex,
  flareFragment,
  flareVertex,
  ghostFragment,
  ghostVertex,
  orbitFragment,
  orbitVertex,
  planetFragment,
  planetVertex,
  ringFragment,
  ringVertex,
  sunFragment,
  sunVertex,
} from './shaders';
import { orbitPosition, SUN_RADIUS, type Body } from './system';
import type { TextureKey } from './textures';

/* The bodies' own colours: their air and the Sun's light. Physical colours of
   the things drawn, not interface colours, so they are not CSS tokens. */
type Look = {
  air: Color;
  haze: number;
  shell: number;
  depth: number;
  relief: number;
  light: number;
};
const LOOKS: Record<PlanetId, Look> = {
  mercury: { air: new Color(0x000000), haze: 0, shell: 0, depth: 0, relief: 0.05, light: 1 }, // token-ignore: no air
  venus: { air: new Color(0xffd08a), haze: 0.9, shell: 0.8, depth: 0.022, relief: 0, light: 0.75 }, // token-ignore: sulphur haze
  earth: {
    air: new Color(0x4c9bff),
    haze: 1.15,
    shell: 1.5,
    depth: 0.021,
    relief: 0.035,
    light: 1,
  }, // token-ignore: blue air
  mars: {
    air: new Color(0xff9a66),
    haze: 0.5,
    shell: 0.4,
    depth: 0.014,
    relief: 0.06,
    light: 0.95,
  }, // token-ignore: dusty air
  jupiter: {
    air: new Color(0xffd9ae),
    haze: 0.35,
    shell: 0.3,
    depth: 0.012,
    relief: 0,
    light: 0.8,
  }, // token-ignore: upper clouds
  saturn: { air: new Color(0xffe2b0), haze: 0.35, shell: 0.3, depth: 0.012, relief: 0, light: 0.7 }, // token-ignore: upper clouds
  uranus: { air: new Color(0x9fefff), haze: 0.6, shell: 0.5, depth: 0.016, relief: 0, light: 0.8 }, // token-ignore: methane
  neptune: { air: new Color(0x5f8dff), haze: 0.8, shell: 0.6, depth: 0.016, relief: 0, light: 1 }, // token-ignore: methane
};
export const SUNLIGHT = new Color(0xfff0dc).multiplyScalar(1.9); // token-ignore: the light the Sun casts
const GHOSTS = [0x5f9dff, 0xffa24d, 0x6fd3c8, 0xff7a3c, 0x7fb0ff]; // token-ignore: the coatings of a camera lens

const SHELL = 1.14;

export type Planet = {
  body: Body;
  /** Carried round the orbit, and swelled when far away. */
  orbit: Group;
  spin: Mesh;
  radius: number;
  /** Earth only: the clouds drift over the ground. */
  drift?: { value: number };
};

export function makePlanet(
  body: Body,
  maps: Partial<Record<TextureKey, Texture>>,
  detail: readonly [number, number],
): Planet {
  const look = LOOKS[body.id];
  const earth = body.id === 'earth';
  const orbit = new Group();
  const tilt = new Group();
  // The axis leans across the arrival's view, so Saturn's ring shows open.
  tilt.rotation.set(body.ring ? 0.35 : 0, 0, body.tilt);
  orbit.add(tilt);

  const uniforms = {
    map: { value: maps[body.id] },
    sunlight: { value: SUNLIGHT.clone().multiplyScalar(look.light) },
    air: { value: look.air },
    haze: { value: look.haze },
    relief: { value: look.relief },
    ...(earth ? { clouds: { value: maps.clouds }, drift: { value: 0 } } : {}),
  };
  const spin = new Mesh(
    new SphereGeometry(body.radius, ...detail),
    new ShaderMaterial({
      uniforms,
      defines: earth ? { EARTH: '' } : {},
      vertexShader: planetVertex,
      fragmentShader: planetFragment,
    }),
  );
  spin.userData.id = body.id;
  tilt.add(spin);

  if (look.shell > 0) {
    tilt.add(
      new Mesh(
        new SphereGeometry(body.radius * SHELL, 48, 32),
        new ShaderMaterial({
          uniforms: {
            air: { value: look.air },
            strength: { value: look.shell },
            depth: { value: look.depth },
            radius: { value: body.radius },
          },
          vertexShader: airVertex,
          fragmentShader: airFragment,
          side: BackSide,
          transparent: true,
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
  }
  if (body.ring) tilt.add(makeRing(body.radius, body.ring, maps.ring!));
  return {
    body,
    orbit,
    spin,
    radius: body.radius,
    drift: (uniforms as { drift?: { value: number } }).drift,
  };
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
    new ShaderMaterial({
      uniforms: {
        map: { value: map },
        sunlight: { value: SUNLIGHT },
        radius: { value: radius },
      },
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/** A thin circle; all of them share one material, so they fade together. */
export function makeOrbits(bodies: ReadonlyArray<Body>, colour: string) {
  const material = new ShaderMaterial({
    uniforms: { colour: { value: new Color(colour) }, opacity: { value: 0.3 } },
    vertexShader: orbitVertex,
    fragmentShader: orbitFragment,
    transparent: true,
    depthWrite: false,
  });
  const group = new Group();
  const steps = 512;
  for (const body of bodies) {
    const points: number[] = [];
    for (let i = 0; i < steps; i++) points.push(...orbitPosition(body, (body.period * i) / steps));
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
    group.add(new LineLoop(geometry, material));
  }
  return { group, opacity: material.uniforms.opacity as { value: number } };
}

/** The Sun's own sphere, its star of rays, and the lens's reflections of it. */
export function makeSun(map: Texture, sunlight: string) {
  const surface = new ShaderMaterial({
    uniforms: { map: { value: map }, time: { value: 0 }, heat: { value: 1 } },
    vertexShader: sunVertex,
    fragmentShader: sunFragment,
  });
  const sphere = new Mesh(new SphereGeometry(SUN_RADIUS, 96, 64), surface);

  const overlay = {
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  } as const;
  const flare = new ShaderMaterial({
    uniforms: {
      colour: { value: new Color(sunlight) },
      strength: { value: 1 },
      reach: { value: 1 },
      disc: { value: 0.1 },
      lamp: { value: 1 },
      aspect: { value: 1 },
      time: { value: 0 },
    },
    vertexShader: flareVertex,
    fragmentShader: flareFragment,
    ...overlay,
  });
  const star = new Mesh(new PlaneGeometry(2, 2), flare);
  star.frustumCulled = false;
  star.renderOrder = 20;

  const quad = new PlaneGeometry(2, 2);
  const geometry = new InstancedBufferGeometry();
  geometry.index = quad.index;
  geometry.setAttribute('position', quad.getAttribute('position'));
  const along = [0.42, 0.12, -0.28, -0.55, -0.95];
  const size = [0.035, 0.016, 0.055, 0.1, 0.2];
  const weight = [0.05, 0.07, 0.03, 0.016, 0.008];
  const tint = GHOSTS.flatMap((hex, i) => new Color(hex).multiplyScalar(weight[i]!).toArray());
  geometry.setAttribute('along', new InstancedBufferAttribute(new Float32Array(along), 1));
  geometry.setAttribute('size', new InstancedBufferAttribute(new Float32Array(size), 1));
  geometry.setAttribute('tint', new InstancedBufferAttribute(new Float32Array(tint), 3));
  const lens = new ShaderMaterial({
    uniforms: {
      sun: { value: new Vector2() },
      aspect: { value: 1 },
      strength: { value: 1 },
    },
    vertexShader: ghostVertex,
    fragmentShader: ghostFragment,
    ...overlay,
  });
  const ghosts = new Mesh(geometry, lens);
  ghosts.frustumCulled = false;
  ghosts.renderOrder = 21;

  return {
    sphere,
    star,
    ghosts,
    surface: surface.uniforms,
    flare: flare.uniforms,
    lens: lens.uniforms,
  };
}
