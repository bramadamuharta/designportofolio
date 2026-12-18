/** What floats between the planets, and the stars streaming past in the warp. */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  Points,
  Quaternion,
  RedFormat,
  RepeatWrapping,
  RingGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three';
import { SUNLIGHT } from './bodies';
import { random } from './random';
import {
  discFragment,
  discVertex,
  dustFragment,
  dustVertex,
  rockFragment,
  rockVertex,
  streakFragment,
  streakVertex,
} from './shaders';
import { distanceOf } from './system';

const DUST_NEAR = new Color(0xffc27a); // token-ignore: dust lit close to the Sun
const DUST_FAR = new Color(0x6f8fc4); // token-ignore: cold dust far from it
const ROCK = new Color(0x6e6459); // token-ignore: the asteroids' grey rock
const STREAK_COLD = new Color(0x6ea2ff); // token-ignore: a star's light, shifted blue
const STREAK_HOT = new Color(0xf4f8ff); // token-ignore: the head of a streak

const DISC = 470;

/** Grains in the disc: dense toward the Sun, thin at the rim, flat as a record. */
export function makeDust(count: number, pixelRatio: number) {
  const next = random(23);
  const grains = new Float32Array(count * 4);
  const phases = new Float32Array(count);
  const belt = [distanceOf(2.1), distanceOf(3.4)] as const;
  for (let i = 0; i < count; i++) {
    // A third of them follow the asteroid belt, the rest thin outward.
    const inBelt = next() < 0.3;
    const distance = inBelt
      ? belt[0] + ((next() + next()) / 2) * (belt[1] - belt[0])
      : 16 + next() ** 1.7 * (DISC - 40);
    const height = (next() + next() + next() - 1.5) * (1.2 + distance * 0.022);
    grains.set([distance, next() * Math.PI * 2, height, 0.05 + next() ** 5 * 0.3], i * 4);
    phases[i] = next();
  }
  const geometry = new BufferGeometry();
  // Only its length is read: the shader places each grain from `grain`.
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('grain', new BufferAttribute(grains, 4));
  geometry.setAttribute('phase', new BufferAttribute(phases, 1));
  const material = new ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      pixelRatio: { value: pixelRatio },
      focal: { value: 1000 },
      near: { value: DUST_NEAR },
      far: { value: DUST_FAR },
    },
    vertexShader: dustVertex,
    fragmentShader: dustFragment,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return { points, uniforms: material.uniforms };
}

/** Soft tiling noise, made once, for the haze of the disc. */
function grainTexture(): DataTexture {
  const size = 256;
  const next = random(41);
  const field = new Float32Array(size * size);
  let amplitude = 0.5;
  for (let cells = 4; cells <= 64; cells *= 2) {
    const grid = Float32Array.from({ length: cells * cells }, next);
    const at = (x: number, y: number) => grid[(y % cells) * cells + (x % cells)]!;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x / size) * cells;
        const v = (y / size) * cells;
        const [i, j] = [Math.floor(u), Math.floor(v)];
        const ease = (t: number) => t * t * (3 - 2 * t);
        const [s, t] = [ease(u - i), ease(v - j)];
        const top = at(i, j) * (1 - s) + at(i + 1, j) * s;
        const low = at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s;
        field[y * size + x]! += (top * (1 - t) + low * t) * amplitude;
      }
    }
    amplitude *= 0.55;
  }
  const texture = new DataTexture(
    Uint8Array.from(field, (value) => Math.min(255, value * 235)),
    size,
    size,
    RedFormat,
  );
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/** The disc's haze: one flat sheet. */
export function makeDisc() {
  const grain = grainTexture();
  const material = new ShaderMaterial({
    uniforms: {
      grain: { value: grain },
      near: { value: DUST_NEAR },
      far: { value: DUST_FAR },
      time: { value: 0 },
      outer: { value: DISC },
    },
    vertexShader: discVertex,
    fragmentShader: discFragment,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
  });
  const mesh = new Mesh(new RingGeometry(8, DISC, 128, 1), material);
  mesh.rotation.x = -Math.PI / 2;
  return { mesh, uniforms: material.uniforms, dispose: () => grain.dispose() };
}

/** Rocks: the belt between Mars and Jupiter, and strays nearer in. */
export function makeRocks(count: number) {
  const next = random(11);
  const geometry = new IcosahedronGeometry(1, 2);
  // One lumpy stone; its instances are squashed and turned so none look alike.
  const position = geometry.attributes.position as BufferAttribute;
  const v = new Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    const lump =
      0.8 + 0.16 * Math.sin(v.x * 3.1 + v.y * 2.3) + 0.14 * Math.sin(v.z * 4.3 - v.x * 2.2 + 1);
    position.setXYZ(i, v.x * lump, v.y * lump, v.z * lump);
  }
  const tumble = new Float32Array(count * 4);
  const material = new ShaderMaterial({
    uniforms: { time: { value: 0 }, colour: { value: ROCK }, sunlight: { value: SUNLIGHT } },
    vertexShader: rockVertex,
    fragmentShader: rockFragment,
  });
  const mesh = new InstancedMesh(geometry, material, count);
  const [inner, outer] = [distanceOf(2.1), distanceOf(3.4)];
  const matrix = new Matrix4();
  const turn = new Quaternion();
  for (let i = 0; i < count; i++) {
    const stray = next() < 0.45;
    const distance = stray ? 70 + next() * 85 : inner + ((next() + next()) / 2) * (outer - inner);
    const angle = next() * Math.PI * 2;
    const height = (next() + next() - 1) * (stray ? 7 : 6);
    const size = (stray ? 0.07 : 0.12) + next() ** 7 * (stray ? 0.5 : 1.1);
    turn.set(next() - 0.5, next() - 0.5, next() - 0.5, next() - 0.5).normalize();
    matrix.compose(
      new Vector3(Math.cos(angle) * distance, height, Math.sin(angle) * distance),
      turn,
      new Vector3(size, size * (0.55 + next() * 0.4), size * (0.7 + next() * 0.5)),
    );
    mesh.setMatrixAt(i, matrix);
    v.set(next() - 0.5, next() - 0.5, next() - 0.5).normalize();
    tumble.set([v.x, v.y, v.z, 0.05 + next() * 0.25], i * 4);
  }
  geometry.setAttribute('tumble', new InstancedBufferAttribute(tumble, 4));
  mesh.frustumCulled = false;
  return { mesh, uniforms: material.uniforms };
}

/** The warp's streaks, in the camera's own space. */
export function makeStreaks(count: number) {
  const next = random(57);
  const span = 420;
  const geometry = new InstancedBufferGeometry();
  // x is the side, y runs from the head (0) to the tail (1).
  geometry.setAttribute(
    'position',
    new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]), 3),
  );
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  const star = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const distance = 3 + Math.sqrt(next()) * 95;
    star.set([next() * Math.PI * 2, distance, next() * span, 0.12 + next() ** 5 * 1.2], i * 4);
  }
  geometry.setAttribute('star', new InstancedBufferAttribute(star, 4));
  geometry.instanceCount = count;
  const material = new ShaderMaterial({
    uniforms: {
      travel: { value: 0 },
      stretch: { value: 0.1 },
      span: { value: span },
      screen: { value: new Vector2(1, 1) },
      width: { value: 0.55 },
      cold: { value: STREAK_COLD },
      hot: { value: STREAK_HOT },
      strength: { value: 0 },
    },
    vertexShader: streakVertex,
    fragmentShader: streakFragment,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: DoubleSide,
    blending: AdditiveBlending,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  return { mesh, uniforms: material.uniforms };
}
