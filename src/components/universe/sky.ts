/** What lies behind the solar system: the Milky Way, the stars, far galaxies. */
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  HalfFloatType,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  WebGLRenderTarget,
  type Texture,
  type WebGLRenderer,
} from 'three';
import { random } from './random';
import { bakeFragment, bakeVertex, starFragment, starVertex } from './shaders';

const STAR_COLD = new Color(0x9fbcff); // token-ignore: a hot blue-white star
const STAR_WARM = new Color(0xffd2a1); // token-ignore: a cool orange star
const GAS_COLD = new Color(0x2f88cc); // token-ignore: oxygen-blue gas along the Milky Way
const GAS_WARM = new Color(0xd99a5c); // token-ignore: the warm light of the galaxy's core

/** The axis the Milky Way's band runs round, so it crosses the arrival at a slant. */
const POLE = new Vector3(-0.7, 0.643, -0.306).normalize();
const SKY_RADIUS = 5000;

/**
 * The sky, painted once into a texture: its noise is far too heavy to run for
 * every pixel of every frame.
 */
export function makeSky(renderer: WebGLRenderer, photo: Texture, small: boolean) {
  const width = small ? 1024 : 2048;
  const target = new WebGLRenderTarget(width, width / 2, {
    type: HalfFloatType,
    depthBuffer: false,
  });
  target.texture.wrapS = RepeatWrapping;
  const material = new ShaderMaterial({
    uniforms: {
      map: { value: photo },
      pole: { value: POLE },
      cold: { value: GAS_COLD },
      warm: { value: GAS_WARM },
    },
    vertexShader: bakeVertex,
    fragmentShader: bakeFragment,
    depthTest: false,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new Scene();
  scene.add(quad);
  renderer.setRenderTarget(target);
  renderer.render(scene, new OrthographicCamera());
  renderer.setRenderTarget(null);
  quad.geometry.dispose();
  material.dispose();

  const mesh = new Mesh(
    new SphereGeometry(SKY_RADIUS, 48, 24),
    new MeshBasicMaterial({
      map: target.texture,
      side: BackSide,
      depthWrite: false,
      depthTest: false,
    }),
  );
  mesh.renderOrder = -10;
  return { mesh, dispose: () => target.dispose() };
}

/** Stars: most faint, a few bright, more than half of them in the Milky Way's band. */
export function makeStars(count: number, pixelRatio: number) {
  const next = random(7);
  const bell = () => (next() + next() + next() - 1.5) / 1.5;
  const positions = new Float32Array(count * 3);
  const colours = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const colour = new Color();
  const at = new Vector3();
  const across = new Vector3(0, 1, 0).cross(POLE).normalize();
  const along = POLE.clone().cross(across);
  for (let i = 0; i < count; i++) {
    if (next() < 0.58) {
      const turn = next() * Math.PI * 2;
      at.copy(across)
        .multiplyScalar(Math.cos(turn))
        .addScaledVector(along, Math.sin(turn))
        .addScaledVector(POLE, bell() * 0.38)
        .normalize();
    } else {
      const turn = next() * Math.PI * 2;
      const y = 2 * next() - 1;
      const flat = Math.sqrt(1 - y * y);
      at.set(Math.cos(turn) * flat, y, Math.sin(turn) * flat);
    }
    positions.set([at.x * 4000, at.y * 4000, at.z * 4000], i * 3);
    const bright = Math.pow(next(), 22);
    const faint = Math.pow(next(), 3);
    colour
      .copy(STAR_COLD)
      .lerp(STAR_WARM, Math.pow(next(), 1.6))
      .multiplyScalar(0.14 + faint * 0.62 + bright * 3.6);
    colours.set([colour.r, colour.g, colour.b], i * 3);
    sizes[i] = 1.5 + faint * 0.9 + bright * 2.6;
    phases[i] = next();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colours, 3));
  geometry.setAttribute('size', new BufferAttribute(sizes, 1));
  geometry.setAttribute('phase', new BufferAttribute(phases, 1));
  const material = new ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      pixelRatio: { value: pixelRatio },
      strength: { value: 1 },
    },
    vertexShader: starVertex,
    fragmentShader: starFragment,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return { points, uniforms: material.uniforms };
}

/** A three.js colour as a canvas fill, with an alpha. */
// prettier-ignore
const canvasColour = (c: Color, alpha: number) => `rgb(${Math.round(c.r * 255)} ${Math.round(c.g * 255)} ${Math.round(c.b * 255)} / ${alpha})`; // token-ignore: converts a star's colour for a canvas

/**
 * A far spiral galaxy, drawn once on a canvas: a bright core and two arms of
 * faint dots. Three of them hang in the sky at different angles.
 */
export function makeGalaxies(): Sprite[] {
  const draw = (seed: number, warm: boolean) => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d')!;
    const next = random(seed);
    const centre = size / 2;
    const core = context.createRadialGradient(centre, centre, 0, centre, centre, size * 0.2);
    const tint = warm ? STAR_WARM : STAR_COLD;
    core.addColorStop(0, canvasColour(new Color(1, 1, 1), 0.95));
    core.addColorStop(0.25, canvasColour(tint, 0.35));
    core.addColorStop(1, canvasColour(tint, 0));
    context.fillStyle = core;
    context.fillRect(0, 0, size, size);
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 0; i < 2600; i++) {
        const along = next();
        const spread = (next() + next() - 1) * 0.7;
        const angle = arm * Math.PI + along * Math.PI * 2.4 + spread;
        const r = 10 + along * size * 0.42;
        context.fillStyle = canvasColour(tint, 0.2 * (1 - along) ** 1.5 + 0.02);
        context.fillRect(centre + Math.cos(angle) * r, centre + Math.sin(angle) * r, 2, 2);
      }
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  };

  // Directions, placed for the arrival: one each side of the Sun, one behind.
  return [
    { at: [-0.95, 0.3, 0.62], scale: 420, seed: 3, warm: false, turn: 0.5 },
    { at: [0.12, 0.34, 1], scale: 250, seed: 5, warm: true, turn: -0.7 },
    { at: [0.6, 0.55, -1], scale: 360, seed: 9, warm: false, turn: 1.3 },
  ].map(({ at, scale, seed, warm, turn }) => {
    const sprite = new Sprite(
      new SpriteMaterial({
        map: draw(seed, warm),
        blending: AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0.4,
        rotation: turn,
      }),
    );
    sprite.position.set(at[0]!, at[1]!, at[2]!).setLength(4200);
    // A galaxy seen at an angle: squashed into an ellipse.
    sprite.scale.set(scale, scale * 0.42, 1);
    return sprite;
  });
}
