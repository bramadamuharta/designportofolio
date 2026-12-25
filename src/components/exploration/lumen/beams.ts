/**
 * The first screen: the price comes in from the left as light, meets in the glass and goes
 * out as four beams, one for each market.
 */
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  ShaderMaterial,
  type IUniform,
} from 'three';
import { follow, priceWalk, settled, smooth, span, type Moving } from './light';
import { makeLoop } from './loop';
import { ICE, makeStudio, type View } from './studio';

const FRAME = { width: 1440, height: 900 };
/** All of the first screen, or on a tall page the glass with the light on both sides. */
const WIDE: View = [0, 0, 1440, 900];
const TALL: View = [480, 50, 900, 900];
/** The light lies behind the glass, so that the glass bends it. */
const BEHIND = -1.6;
const LINE = { width: 2.6, bright: 2.6 };
/** Where each beam ends at the right edge, top and bottom, and how bright it is. */
const FANS = [
  [150, 318, 1],
  [318, 486, 0.86],
  [486, 654, 0.72],
  [654, 822, 0.58],
] as const;
const FROM = { x: 880, y: 516 };

/** The opening, in ms: the glass comes out of the dark, the price runs in, the beams open. */
const OPENING = { dark: [0, 1300], turn: [0, 2700], line: [250, 1650], fan: [1500, 2600] } as const;
const OPEN = 2700;
/** Now and then a brighter light goes through it all. */
const PULSE = { first: 6500, every: 9000, lasts: 2600 };
const REST = { x: 0.12, y: 0.3 };
/** How it stands before the opening. */
const BEFORE = 1.5;
const LEAN = { x: 0.16, y: 0.34 };
/** How far it turns while the first screen is scrolled away. */
const AWAY = 1.1;

const pass = /* glsl */ `
varying vec2 v;
void main() {
  v = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

/** `late`: the page has opened on the still picture, so it comes in as that picture stands. */
export async function makeBeams(canvas: HTMLCanvasElement, area: HTMLElement, late: () => boolean) {
  const studio = await makeStudio({
    canvas,
    frame: FRAME,
    glass: { scale: 0.1499, clear: 12, back: 0.18, front: 0.32 },
    bloom: { strength: 0.26, radius: 0.5 },
  });
  const { crystal, place, scene } = studio;
  crystal.position.copy(place(860, 520));

  /** How much of the light is there, and where the pulse is: 0 at the left, 1 at the right. */
  const light = { drawn: { value: 0 }, open: { value: 0 }, pulse: { value: -1 } };
  const shine = (fragmentShader: string, own: Record<string, IUniform> = {}) =>
    new ShaderMaterial({
      side: DoubleSide,
      transparent: false,
      uniforms: { ...light, ...own },
      vertexShader: pass,
      fragmentShader,
    });

  /** A strip: pairs of points, each with how far along it is. */
  const strip = (pairs: [along: number, top: number[], bottom: number[]][]) => {
    const at: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    pairs.forEach(([along, top, bottom], i) => {
      for (const [side, [x, y]] of [top, bottom].entries()) {
        at.push(...place(x!, y!, BEHIND).toArray());
        uv.push(along, side);
      }
      if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    });
    const shape = new BufferGeometry();
    shape.setAttribute('position', new Float32BufferAttribute(at, 3));
    shape.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    shape.setIndex(index);
    return shape;
  };

  const walk = priceWalk();
  const price = strip(
    walk.map(([x, y], i) => {
      const [ax, ay] = walk[Math.max(0, i - 1)]!;
      const [bx, by] = walk[Math.min(walk.length - 1, i + 1)]!;
      const long = Math.hypot(bx - ax, by - ay);
      const [sx, sy] = [
        ((ay - by) / long) * (LINE.width / 2),
        ((bx - ax) / long) * (LINE.width / 2),
      ];
      return [i / (walk.length - 1), [x + sx, y + sy], [x - sx, y - sy]];
    }),
  );
  scene.add(
    new Mesh(
      price,
      shine(
        /* glsl */ `
varying vec2 v;
uniform float drawn, pulse;
uniform vec3 ice;
void main() {
  if (v.x > drawn) discard;
  float tip = exp(-(drawn - v.x) * 26.0) * step(drawn, 0.999);
  float beat = exp(-pow((v.x - pulse * 2.0) * 9.0, 2.0));
  gl_FragColor = vec4(ice * (1.0 + tip * 2.4 + beat * 1.8), 1.0);
}`,
        { ice: { value: new Color(ICE).multiplyScalar(LINE.bright) } },
      ),
    ),
  );

  const edge = FRAME.width + 40;
  for (const [top, bottom, bright] of FANS) {
    const side = (end: number, along: number) => {
      const start = FROM.y + (end - 486) * 0.05;
      return [FROM.x + (edge - FROM.x) * along, start + (end - start) * along];
    };
    const fan = strip(
      Array.from({ length: 81 }, (_, i) => [i / 80, side(top, i / 80), side(bottom, i / 80)]),
    );
    scene.add(
      new Mesh(
        fan,
        shine(
          /* glsl */ `
varying vec2 v;
uniform float open, pulse, bright;
void main() {
  if (v.x > open) discard;
  float sheet = pow(clamp(1.0 - v.y, 0.0, 1.0), 2.3) * 0.62 + (1.0 - smoothstep(0.0, 0.035, v.y)) * 0.7;
  // Beside an edge v.x can be a little under 0, whose power is no number, and the bloom
  // would spread that one black point over the whole picture.
  float far = mix(1.6, 0.3, pow(max(v.x, 0.0), 0.6));
  float front = exp(-(open - v.x) * 9.0) * step(open, 0.999);
  float beat = exp(-pow((v.x - (pulse * 2.0 - 1.0)) * 4.0, 2.0));
  vec3 ice = mix(vec3(0.50, 0.86, 0.98), vec3(0.20, 0.58, 0.74), v.y);
  gl_FragColor = vec4(vec3(0.0025, 0.0025, 0.003) + ice * sheet * far * bright * (1.0 + front + beat * 0.7), 1.0);
}`,
          { bright: { value: 1.3 * bright } },
        ),
      ),
    );
  }

  await studio.ready();
  const opened = late();
  const narrow = matchMedia('(width < 64rem)');
  const mouse = { x: 0, y: 0 };
  let began = 0;
  let due = Infinity;
  let timer = 0;
  let x: Moving = { at: 0, speed: 0 };
  let y: Moving = { at: 0, speed: 0 };

  const loop = makeLoop(canvas, (now, seconds) => {
    studio.fit(narrow.matches ? TALL : WIDE);
    if (!began) {
      began = opened ? now - OPEN : now;
      due = began + PULSE.first;
    }
    const since = now - began;
    const part = ([from, to]: readonly [number, number]) => span(since, from, to);
    crystal.material.envMapIntensity = 1.6 * smooth(part(OPENING.dark));
    light.drawn.value = smooth(part(OPENING.line));
    light.open.value = 1 - (1 - part(OPENING.fan)) ** 3;

    const away = Math.min(1, Math.max(0, window.scrollY / (area.offsetHeight || 1)));
    const toX = mouse.y * LEAN.x;
    const toY = mouse.x * LEAN.y - away * AWAY;
    x = follow(x, toX, seconds, 5);
    y = follow(y, toY, seconds, 5);
    const turned = 1 - (1 - part(OPENING.turn)) ** 4;
    crystal.rotation.set(REST.x + x.at, REST.y + BEFORE * (1 - turned) + y.at, 0);

    const beat = (now - due) / PULSE.lasts;
    light.pulse.value = beat > 0 && beat < 1 ? beat * 1.3 - 0.15 : -1;
    if (beat >= 1) due = now + PULSE.every;
    studio.draw();

    if (since < OPEN || !settled(x, toX) || !settled(y, toY)) return 'busy';
    if (beat > 0 && beat < 1) return 'calm';
    clearTimeout(timer);
    timer = window.setTimeout(loop.wake, Math.max(60, due - now));
    return 'rest';
  });

  const lean = ({ pointerType, clientX, clientY }: PointerEvent) => {
    if (pointerType !== 'mouse') return;
    const { left, top, width, height } = area.getBoundingClientRect();
    mouse.x = ((clientX - left) / width) * 2 - 1;
    mouse.y = ((clientY - top) / height) * 2 - 1;
    loop.wake();
  };
  const upright = () => {
    mouse.x = mouse.y = 0;
    loop.wake();
  };
  const quit = new AbortController();
  const { signal } = quit;
  area.addEventListener('pointermove', lean, { signal });
  area.addEventListener('pointerleave', upright, { signal });
  window.addEventListener('scroll', loop.wake, { signal, passive: true });
  const sized = new ResizeObserver(loop.wake);
  sized.observe(canvas);

  return {
    dispose() {
      quit.abort();
      clearTimeout(timer);
      sized.disconnect();
      loop.stop();
      studio.dispose();
    },
  };
}
