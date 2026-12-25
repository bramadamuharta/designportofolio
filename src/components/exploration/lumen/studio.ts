/**
 * The crystal of Lumen: its logo as a thick piece of real glass in a dark studio, and the
 * way it is drawn. Everything is placed in the units of the Figma frame. Both of its
 * scenes, the first screen (beams.ts) and the switch at the end (knob.ts), start here.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  HalfFloatType,
  LinearToneMapping,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { pixelsFor } from './light';
import crystalFile from '@/assets/explorations/lumen/crystal.bin?url';

/** What of the frame a canvas shows: all of it, or a part (on a phone). */
export type View = readonly [x: number, y: number, width: number, height: number];

export type StudioOptions = {
  canvas: HTMLCanvasElement;
  frame: { width: number; height: number };
  /** How large the glass is, how clear, and the two soft lights behind and before it. */
  glass: { scale: number; clear: number; back: number; front: number };
  bloom: { strength: number; radius: number };
};

/** The base colour of Lumen: --lumen-ice in lumen.css. */
export const ICE = 0xade6f6;
const COOL = 0xe2ebf2;
const GROUND = 0x050506;
const WHITE = 0xffffff;
/** How far away the camera stands, and how many units of the frame make one of the scene's. */
const FAR = 20;
const UNIT = 100;
/** The most the scene is ever drawn with. */
const PIXELS = 1_600_000;

/** The lamps of the studio: colour, brightness, size and place. */
function lamps(back: number, front: number) {
  return [
    [COOL, 5.2, 1, 9, -7, 1, 3],
    [WHITE, 14, 0.24, 8, -5, 2, 6],
    [ICE, 3.25, 1.4, 8, 7, 0, 2],
    [COOL, 1.95, 1, 6, 5, -3, -6],
    [COOL, 3.25, 8, 1, 0, 8, -2],
    [COOL, 1.95, 7, 0.6, 0, -7, 3],
    [WHITE, 8, 0.22, 6, 3, 4, 7],
    [COOL, 1.43, 3, 6, -4, -1, -8],
    [COOL, back, 9, 5, 2, 3, -9],
    [COOL, front, 5, 3, -3, 5, 8],
    [ICE, front, 4, 3, 5, -4, 8],
    [ICE, 1.625, 0.4, 7, 1.5, 0, 9],
  ] as const;
}

/** The logo, thick, with its edges ground (made by scripts/lumen-crystal.mjs). */
async function makeGlass(scale: number): Promise<BufferGeometry> {
  const file = await fetch(crystalFile);
  if (!file.ok) throw new Error(`crystal.bin: ${file.status}`);
  const data = await file.arrayBuffer();
  const [count] = new Uint32Array(data, 0, 1);
  const numbers = count! * 3;
  const facing = 4 + numbers * 2;
  const solid = new BufferGeometry();
  const place = Float32Array.from(new Int16Array(data, 4, numbers), (at) => (at / 1000) * scale);
  solid.setAttribute('position', new BufferAttribute(place, 3));
  solid.setAttribute('normal', new BufferAttribute(new Int16Array(data, facing, numbers), 3, true));
  solid.setIndex(new BufferAttribute(new Uint16Array(data, facing + numbers * 2), 1));
  return solid;
}

export async function makeStudio({ canvas, frame, glass, bloom }: StudioOptions) {
  const shape = await makeGlass(glass.scale);
  const renderer = new WebGLRenderer({ canvas, powerPreference: 'low-power' });
  renderer.toneMapping = LinearToneMapping;

  const room = new Scene();
  room.background = new Color(0x08090b);
  for (const [colour, bright, w, h, x, y, z] of lamps(glass.back, glass.front)) {
    const lamp = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({
        color: new Color(colour).multiplyScalar(bright),
        side: DoubleSide,
      }),
    );
    lamp.position.set(x, y, z);
    lamp.lookAt(0, 0, 0);
    room.add(lamp);
  }
  const mapper = new PMREMGenerator(renderer);
  const seen = mapper.fromScene(room, 0.008);
  mapper.dispose();

  const scene = new Scene();
  scene.environment = seen.texture;
  scene.background = new Color(GROUND);
  const tall = (2 * Math.atan(frame.height / 2 / UNIT / FAR) * 180) / Math.PI;
  const camera = new PerspectiveCamera(tall, frame.width / frame.height, 0.1, 80);
  camera.position.z = FAR;

  const crystal = new Mesh(
    shape,
    new MeshPhysicalMaterial({
      roughness: 0,
      transmission: 1,
      thickness: 1.4,
      ior: 1.5,
      dispersion: 1.5,
      attenuationColor: new Color(0x6b7480),
      attenuationDistance: glass.clear,
      envMapIntensity: 1.6,
      clearcoat: 1,
      clearcoatRoughness: 0.01,
      side: DoubleSide,
    }),
  );
  scene.add(crystal);

  const target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new Vector2(4, 4), bloom.strength, bloom.radius, 1));
  composer.addPass(new OutputPass());

  return {
    scene,
    crystal,
    /** A point of the frame in the scene, at a depth. */
    place(x: number, y: number, z = 0): Vector3 {
      const nearer = (FAR - z) / FAR / UNIT;
      return new Vector3((x - frame.width / 2) * nearer, (frame.height / 2 - y) * nearer, z);
    },
    /** Fits the drawing to the canvas on the page; says whether anything changed. */
    fit([x, y, w, h]: View): boolean {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return false;
      const [wide, high] = pixelsFor(clientWidth, clientHeight, devicePixelRatio, PIXELS);
      const same = canvas.width === wide && canvas.height === high && camera.view?.offsetX === x;
      if (same) return false;
      renderer.setSize(wide, high, false);
      composer.setSize(wide, high);
      camera.setViewOffset(frame.width, frame.height, x, y, w, h);
      return true;
    },
    /** Works the shaders out beforehand, without holding the page still meanwhile. */
    ready: () => renderer.compileAsync(scene, camera),
    draw: () => composer.render(),
    dispose() {
      seen.dispose();
      composer.dispose();
      target.dispose();
      scene.traverse((thing) => {
        if (!(thing instanceof Mesh)) return;
        thing.geometry.dispose();
        thing.material.dispose();
      });
      renderer.dispose();
    },
  };
}
