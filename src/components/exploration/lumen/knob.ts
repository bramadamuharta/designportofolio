/** The switch at the end: the same crystal is its knob, and turns over on its way. */
import { Mesh, PlaneGeometry, ShaderMaterial } from 'three';
import { follow, settled, type Moving } from './light';
import { makeLoop } from './loop';
import { makeStudio, type View } from './studio';

const FRAME = { width: 1200, height: 560 };
/** Drawn with room around the switch, so that the glass's shine is never cut off. */
const ALL: View = [-120, -56, 1440, 672];
/** The track, and where the knob stands: off and on. */
const TRACK = { x: [80, 1120], y: [130, 430], z: -1.2 } as const;
const OFF = 270;
const ON = 930;
const REST = { x: 0.12, y: 0.3 };
const LEAN = { x: 0.14, y: 0.26 };

export async function makeKnob(canvas: HTMLCanvasElement, area: HTMLElement, isOn: () => boolean) {
  const studio = await makeStudio({
    canvas,
    frame: FRAME,
    glass: { scale: 0.135, clear: 30, back: 0.12, front: 0.2 },
    bloom: { strength: 0.2, radius: 0.6 },
  });
  const { crystal, place, scene } = studio;
  const a = place(TRACK.x[0], TRACK.y[0], TRACK.z);
  const b = place(TRACK.x[1], TRACK.y[1], TRACK.z);
  const power = { value: 0 };
  const track = new Mesh(
    new PlaneGeometry(b.x - a.x, a.y - b.y),
    new ShaderMaterial({
      uniforms: { ratio: { value: (b.x - a.x) / (a.y - b.y) }, power },
      vertexShader: /* glsl */ `
varying vec2 v;
void main() {
  v = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
      fragmentShader: /* glsl */ `
varying vec2 v;
uniform float ratio, power;
void main() {
  vec2 p = (v - 0.5) * vec2(ratio, 1.0);
  float d = length(vec2(max(abs(p.x) - (ratio - 1.0) * 0.5, 0.0), p.y)) - 0.5;
  if (d > 0.0) discard;
  float lit = smoothstep(0.05, 1.0, v.x);
  lit *= lit;
  float s = pow(clamp(v.y, 0.0, 1.0), 1.6);
  vec3 off = vec3(0.012, 0.012, 0.014) + vec3(0.02) * s;
  vec3 on = mix(vec3(0.20, 0.58, 0.74) * 0.4, vec3(0.46, 0.84, 0.97) * 1.2, s) * 1.25;
  float rim = smoothstep(-0.012, 0.0, d) * 0.10 * (0.3 + v.y);
  gl_FragColor = vec4(mix(off, on * power, lit * mix(0.35, 1.0, power)) + rim, 1.0);
}`,
    }),
  );
  track.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, TRACK.z);
  scene.add(track);

  await studio.ready();
  const mouse = { x: 0, y: 0 };
  let to = isOn() ? 1 : 0;
  let slid: Moving = { at: to, speed: 0 };
  let x: Moving = { at: 0, speed: 0 };
  let y: Moving = { at: 0, speed: 0 };
  let drawn = false;

  const loop = makeLoop(canvas, (_, seconds) => {
    const sized = studio.fit(ALL);
    const [toX, toY] = [mouse.y * LEAN.x, mouse.x * LEAN.y];
    slid = follow(slid, to, seconds, 6);
    x = follow(x, toX, seconds, 5);
    y = follow(y, toY, seconds, 5);
    const still = settled(slid, to) && settled(x, toX) && settled(y, toY);
    if (still && drawn && !sized) return 'rest';
    drawn = true;
    power.value = slid.at;
    crystal.position.copy(place(OFF + (ON - OFF) * slid.at, 280));
    crystal.rotation.set(REST.x + x.at, REST.y + y.at + slid.at * Math.PI * 2, 0);
    studio.draw();
    return 'busy';
  });

  const quit = new AbortController();
  const { signal } = quit;
  area.addEventListener(
    'pointermove',
    ({ pointerType, clientX, clientY }) => {
      if (pointerType !== 'mouse') return;
      const { left, top, width, height } = area.getBoundingClientRect();
      mouse.x = ((clientX - left) / width) * 2 - 1;
      mouse.y = ((clientY - top) / height) * 2 - 1;
      loop.wake();
    },
    { signal },
  );
  area.addEventListener(
    'pointerleave',
    () => {
      mouse.x = mouse.y = 0;
      loop.wake();
    },
    { signal },
  );
  const sized = new ResizeObserver(loop.wake);
  sized.observe(canvas);

  return {
    turn(on: boolean) {
      to = on ? 1 : 0;
      loop.wake();
    },
    dispose() {
      quit.abort();
      sized.disconnect();
      loop.stop();
      studio.dispose();
    },
  };
}
