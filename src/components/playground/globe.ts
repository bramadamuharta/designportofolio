/**
 * The Exploration globe: a ball tiled with every shot, larger than the screen,
 * to spin by hand (Brama, 2026-12-17). Drag, throw, scroll, pinch; left alone
 * it turns slowly by itself. The cards are painted once (cardPicture.ts) and
 * only placed on the ball here, so a frame costs two dozen draws whatever the
 * number of cards. Space behind it is another canvas (works/drift.ts).
 */
import {
  BackSide,
  BufferAttribute,
  CanvasTexture,
  Color,
  CustomBlending,
  FrontSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Matrix3,
  Matrix4,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Texture,
} from 'three';
import { frameGap } from '@/components/universe/camera';
import type { Box } from '@/lib/flip';
import { wheelKind } from '@/components/universe/wheel';
import { paintCard, CORNER } from './cardPicture';
import {
  CELL,
  cellAt,
  coast,
  dealSphere,
  DISTANCE,
  globeRadius,
  MAX_PITCH,
  nearestOf,
  pointUnder,
  throwSpeed,
  turnTo,
  type Cell,
  type Move,
  type Turn,
} from './sphere';
import { createSwipe } from './swipe';

export type GlobeShot = { src: string };

export type Globe = {
  /** Shows these shots, by their place in the list the globe was made with. */
  deal(shots: readonly number[]): void;
  /** Turns the nearest copy of a shot to the front and lights it up. */
  face(shot: number): void;
  unlight(): void;
  /** While a shot is open its card is off the globe, and the globe holds still. */
  take(shot: number, cell?: number): void;
  putBack(): void;
  /** Where the taken tile is on the screen. */
  window(): Box | null;
  resize(width: number, height: number): void;
  dispose(): void;
};

/** The most pixels a frame is drawn with: the shots have to stay sharp. */
const PIXELS = 3_600_000;
/** How fast it turns by itself, radians a second: a round in four minutes. */
const DRIFT = (2 * Math.PI) / 240;
/** Quiet time after the visitor let go before it turns by itself again, ms. */
const REST = 1400;
/** Closer, but never further: the globe always runs off the screen (Brama, 2026-12-17). */
const ZOOM = { min: 1, max: 1.9 } as const;
const DRAG_THRESHOLD = 6;
/** The fastest a flick can spin it, radians a second: past that it is a blur. */
const THROW_MAX = 7;
/** Spinning faster than this, radians a second, it is drawn at 60 frames a second. */
const SMOOTH = 0.1;
/** How much larger a lifted card is drawn: it pops off the ball (Brama, 2026-12-18). */
const POP = 0.16;

const vertexShader = /* glsl */ `
  attribute vec4 place; // latitude, longitude, when it comes in, whether it is there
  attribute float lift;
  uniform mat3 turn;
  uniform vec2 size;
  uniform float clock;
  uniform float gone;
  uniform float pop;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vAt;
  varying float vLift;
  varying float vHigh;
  float settle(float x) {
    x = clamp(x, 0.0, 1.0) - 1.0;
    return 1.0 + 2.2 * x * x * x + 1.2 * x * x;
  }
  void main() {
    vUv = uv;
    vLift = lift;
    float there = settle((clock - place.z) / 0.8) * (1.0 - gone) * place.w;
    float lat = place.x;
    float lon = place.y;
    vec3 n = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
    vec3 e = vec3(cos(lon), 0.0, -sin(lon));
    vec3 u = cross(n, e);
    // Laid flat on the ball, then bent to it.
    vec2 p = position.xy * size * there * (1.0 + pop * lift);
    vec3 at = normalize(n + e * p.x + u * p.y);
    vNormal = turn * at;
    // Lifted, it stands off the ball, towards the eye.
    vAt = vNormal * (1.0 - 0.3 * (1.0 - there)) + vec3(0.0, 0.0, 0.06 * lift);
    gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
    vHigh = gl_Position.y / gl_Position.w;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 lit;
  uniform vec3 air;
  uniform float corner;
  uniform float ratio;
  uniform float inside;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vAt;
  varying float vLift;
  varying float vHigh;
  void main() {
    vec4 card = texture2D(map, vUv); // premultiplied
    vec3 toEye = normalize(cameraPosition - vAt);
    float facing = abs(dot(normalize(vNormal), toEye));
    if (inside > 0.5) {
      // The far side of the ball, seen from within: there, but in the dark.
      gl_FragColor = vec4(card.rgb * 0.2, card.a * 0.85);
      return;
    }
    vec3 colour = card.rgb * mix(0.3, 1.0, smoothstep(0.0, 0.62, facing));
    // Night falls towards the foot of the screen, where the bars lie.
    colour *= mix(0.2, 1.0, smoothstep(-1.05, -0.35, vHigh));
    // A lifted card comes out into the light, wherever it lies.
    colour = mix(colour, card.rgb, 0.6 * min(vLift, 1.0));
    // The thin air round the curve, and one broad glint of the Sun.
    colour += air * card.a * pow(1.0 - facing, 3.0) * 0.4;
    vec3 halfway = normalize(normalize(vec3(0.75, 0.8, 0.9)) + toEye);
    colour += card.a * 0.1 * pow(max(dot(normalize(vNormal), halfway), 0.0), 26.0);
    // Under the pointer the rim lights up.
    vec2 q = abs(vUv - 0.5) * vec2(1.0, ratio) - (vec2(0.5, 0.5 * ratio) - corner - 0.006);
    float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
    float rim = smoothstep(0.016, 0.002, abs(edge + 0.004));
    colour = mix(colour, lit * card.a, rim * min(vLift, 1.0));
    gl_FragColor = vec4(colour, card.a);
  }
`;

/** Dims the stars inside the ball, and lets its air glow a little past its edge. */
const airVertex = /* glsl */ `
  varying vec2 vAt;
  uniform vec2 reach;
  void main() {
    vAt = position.xy * reach;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;
const airFragment = /* glsl */ `
  varying vec2 vAt;
  uniform vec3 air;
  uniform float shown;
  void main() {
    float d = length(vAt);
    float soft = fwidth(d);
    float within = 1.0 - smoothstep(1.0 - soft, 1.0 + soft, d);
    float glow = within > 0.0 ? pow(clamp(d, 0.0, 1.0), 24.0) * 0.28 : exp((1.0 - d) * 18.0) * 0.28;
    gl_FragColor = vec4(air * glow, 0.5 * within) * shown;
  }
`;

export async function createGlobe(
  canvas: HTMLCanvasElement,
  shots: readonly GlobeShot[],
  options: {
    coarse: boolean;
    still: boolean;
    onOpen: (shot: number, cell: number) => void;
    onTurn: (turn: Turn) => void;
  },
): Promise<Globe> {
  const { coarse, still } = options;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setClearColor(0, 0);

  const pictures: Texture[] = [];
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const painted = await Promise.all(shots.map((shot) => paintCard(shot.src, coarse ? 560 : 800)));
  for (const picture of painted) {
    const texture = new CanvasTexture(picture);
    texture.premultiplyAlpha = true;
    texture.anisotropy = anisotropy;
    renderer.initTexture(texture);
    pictures.push(texture);
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 10);
  camera.position.set(0, 0, DISTANCE);

  const token = (name: string) =>
    new Color()
      .setStyle(getComputedStyle(document.documentElement).getPropertyValue(name).trim())
      .convertLinearToSRGB();
  const shared = {
    turn: { value: new Matrix3() },
    size: { value: new Vector2(CELL.width, CELL.height) },
    clock: { value: still ? 99 : 0 },
    gone: { value: 0 },
    pop: { value: POP },
    lit: { value: token('--starlight') },
    air: { value: token('--air') },
    corner: { value: CORNER },
    ratio: { value: CELL.height / CELL.width },
  };
  const blending = {
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  } as const;
  const faces = pictures.map((map) =>
    [1, 0].map(
      (inside) =>
        new ShaderMaterial({
          ...blending,
          uniforms: { ...shared, map: { value: map }, inside: { value: inside } },
          vertexShader,
          fragmentShader,
          side: inside ? BackSide : FrontSide,
        }),
    ),
  );

  const air = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      ...blending,
      uniforms: { air: shared.air, reach: { value: new Vector2(1, 1) }, shown: { value: 0 } },
      vertexShader: airVertex,
      fragmentShader: airFragment,
    }),
  );
  air.frustumCulled = false;
  air.renderOrder = 1;
  scene.add(air);

  /* ── The cards ───────────────────────────────────────────────────────── */

  const patch = new PlaneGeometry(1, 1, 6, 5);
  let cells: Cell[] = [];
  /** Which shot of the list each dealt one is. */
  let dealt: readonly number[] = [];
  let meshes: Mesh[] = [];
  /** Where a cell's numbers are: its geometry and its place in it. */
  let slots: Array<{ geometry: InstancedBufferGeometry; at: number }> = [];

  const turn: Turn = { yaw: 0, pitch: 0.12 };

  /**
   * A card's shape, a copy for every geometry: a geometry let go frees the
   * buffers of its attributes, and when those were shared they went from under
   * the cards still drawn with them, which then vanished (Brama, 2026-12-18).
   */
  const shape = (count: number) => {
    const geometry = new InstancedBufferGeometry();
    geometry.index = patch.index!.clone();
    geometry.setAttribute('position', patch.getAttribute('position').clone());
    geometry.setAttribute('uv', patch.getAttribute('uv').clone());
    geometry.setAttribute(
      'place',
      new InstancedBufferAttribute(new Float32Array(Math.max(1, count) * 4), 4),
    );
    geometry.setAttribute(
      'lift',
      new InstancedBufferAttribute(new Float32Array(Math.max(1, count)), 1),
    );
    geometry.instanceCount = count;
    return geometry;
  };

  const clear = () => {
    for (const mesh of meshes) {
      scene.remove(mesh);
      mesh.geometry.dispose();
    }
    meshes = [];
    for (const i of [...raised.keys()]) lower(i);
    hidden = new Set();
  };
  const lay = (next: readonly number[]) => {
    clear();
    dealt = next;
    cells = dealSphere(next.length);
    slots = [];
    const front = { lat: turn.pitch, lon: -turn.yaw };
    next.forEach((shot, n) => {
      const mine = cells.flatMap((cell, i) => (cell.shot === n ? [i] : []));
      const geometry = shape(mine.length);
      const place = (geometry.getAttribute('place') as BufferAttribute).array as Float32Array;
      mine.forEach((i, at) => {
        const { lat, lon } = cells[i]!;
        const ahead =
          Math.sin(lat) * Math.sin(front.lat) +
          Math.cos(lat) * Math.cos(front.lat) * Math.cos(lon - front.lon);
        // They come in from the middle outward, not quite in step.
        const delay = (Math.acos(Math.max(-1, Math.min(1, ahead))) / Math.PI) * 0.9;
        place.set([lat, lon, delay + ((i * 37) % 10) * 0.02, 1], at * 4);
        slots[i] = { geometry, at };
      });
      faces[shot]!.forEach((material, side) => {
        const mesh = new Mesh(geometry, material);
        mesh.frustumCulled = false;
        // Far side, air, near side.
        mesh.renderOrder = side * 2;
        meshes.push(mesh);
        scene.add(mesh);
      });
    });
    if (!still) shared.clock.value = 0;
  };
  const write = (i: number, value: number) => {
    const slot = slots[i];
    if (!slot) return;
    const attribute = slot.geometry.getAttribute('place') as BufferAttribute;
    attribute.setW(slot.at, value);
    attribute.needsUpdate = true;
  };
  /**
   * The cards off the ball: the one taken, and each lifted one, drawn by its
   * copy instead. Worked out afresh from those two, so that none is ever left
   * hidden by a step missed on the way.
   */
  let hidden = new Set<number>();
  const sync = () => {
    const off = new Set(raised.keys());
    if (taken >= 0) off.add(taken);
    for (const i of hidden) if (!off.has(i)) write(i, 1);
    for (const i of off) if (!hidden.has(i)) write(i, 0);
    hidden = off;
  };

  /**
   * A lifted card leaves the ball for a copy of its own, drawn after all the
   * others, so its neighbours never cover it (Brama, 2026-12-18).
   */
  const raised = new Map<number, Mesh>();
  /** The copies, made once and kept for the life of the globe: none is let go mid-way. */
  const spare: Mesh[] = Array.from({ length: 6 }, () => {
    const mesh = new Mesh(shape(1), faces[0]![1]);
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  });
  const copies = [...spare];
  const raise = (i: number, value: number) => {
    let mesh = raised.get(i);
    const slot = slots[i];
    if (!mesh && slot) {
      mesh = spare.pop();
      // More lifted at once than there are copies: this one stays on the ball.
      if (!mesh) return;
      const from = slot.geometry.getAttribute('place') as BufferAttribute;
      const place = mesh.geometry.getAttribute('place') as BufferAttribute;
      place.setXYZW(0, from.getX(slot.at), from.getY(slot.at), from.getZ(slot.at), 1);
      place.needsUpdate = true;
      mesh.material = faces[dealt[cells[i]!.shot]!]![1]!;
      mesh.visible = true;
      raised.set(i, mesh);
    }
    if (!mesh) return;
    const lift = mesh.geometry.getAttribute('lift') as BufferAttribute;
    lift.setX(0, value);
    lift.needsUpdate = true;
    // The one rising goes over the one sinking.
    mesh.renderOrder = 3 + value;
  };
  const lower = (i: number) => {
    const mesh = raised.get(i);
    if (!mesh) return;
    mesh.visible = false;
    raised.delete(i);
    spare.push(mesh);
  };

  /* ── How it moves ────────────────────────────────────────────────────── */

  let width = 1;
  let height = 1;
  /** The globe's radius on screen at zoom 1, px. */
  let radius = 1;
  let zoom = 1;
  let zoomTo = 1;
  /** Radians a second: a throw running down, and then the globe's own slow turn. */
  const speed = { yaw: 0, pitch: 0 };
  /** Which way it turns by itself: the way it was last thrown. */
  let direction = -1;
  /** Where the hand was over the last moves, to tell how hard it threw. */
  let moves: Move[] = [];
  let glide: Turn | null = null;
  let quietUntil = 0;
  /** Two fingers on a trackpad, and when they (or a wheel) last turned it. */
  const swipe = createSwipe();
  let wheeled = -Infinity;
  let waiting: readonly number[] | null = null;
  let leaving = 0;
  /** The card under the pointer, the one lit for the keyboard, the one taken off. */
  let over = -1;
  let lamp = -1;
  let taken = -1;
  /** How far the taken card was lifted: it flies out, and back, at that size. */
  let takenLift = 0;
  const lifts = new Map<number, number>();
  const pointer = { x: 0, y: 0, inside: false };

  /** Pixels that a radian at the front of the globe covers. */
  const perRadian = () => (radius * zoom * Math.sqrt(DISTANCE * DISTANCE - 1)) / (DISTANCE - 1);
  const under = (x: number, y: number) => {
    const size = radius * zoom;
    const at = pointUnder((x - width / 2) / size, (height / 2 - y) / size, turn);
    if (!at) return -1;
    // The lifted card is larger: it stays under the pointer as long as it is drawn there.
    const held = cells[over];
    if (held && cellAt([held], at.lat, at.lon, 1 + POP) === 0) return over;
    return cellAt(cells, at.lat, at.lon);
  };
  const hold = () => {
    quietUntil = performance.now() + REST;
  };

  const project = () => {
    const focal = radius * zoom * Math.sqrt(DISTANCE * DISTANCE - 1);
    camera.fov = (Math.atan(height / 2 / focal) * 360) / Math.PI;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    (air.material.uniforms.reach!.value as Vector2).set(
      width / 2 / (radius * zoom),
      height / 2 / (radius * zoom),
    );
  };
  const spin = new Matrix4();
  const tip = new Matrix4();
  const aim = () => {
    tip.makeRotationX(turn.pitch).multiply(spin.makeRotationY(turn.yaw));
    shared.turn.value.setFromMatrix4(tip);
  };

  let last = performance.now();
  let frame = 0;
  let wasHeld = false;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    // Fingers put down on the trackpad again stop it, as a hand on it does.
    if (swipe.ended(now) === 'stopped') {
      speed.yaw = speed.pitch = 0;
      hold();
    }
    // What the spin runs down to: its own slow turn, or nothing while it is held still.
    const target = !still && taken < 0 && lamp < 0 && now > quietUntil ? DRIFT * direction : 0;
    const coasting = Math.abs(speed.yaw - target) + Math.abs(speed.pitch) > 0.004;
    const busy =
      drag !== null ||
      now - wheeled < 120 ||
      glide !== null ||
      waiting !== null ||
      lifts.size > 0 ||
      zoom !== zoomTo ||
      shared.clock.value < 3 ||
      // Slower than this a frame moves it a pixel or two: 30 a second is smooth enough.
      (coasting && Math.abs(speed.yaw) + Math.abs(speed.pitch) > SMOOTH);
    if (now - last < frameGap({ busy, focused: document.hasFocus() }) - 4) return;
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    let moving = false;

    if (glide) {
      const follow = still ? 1 : 1 - Math.exp(-delta * 6);
      turn.yaw += (glide.yaw - turn.yaw) * follow;
      turn.pitch += (glide.pitch - turn.pitch) * follow;
      if (Math.abs(glide.yaw - turn.yaw) + Math.abs(glide.pitch - turn.pitch) < 0.0005)
        glide = null;
      moving = true;
    } else if (!drag) {
      // A throw glides on until its spin has run down into the slow turn (Brama, 2026-12-18).
      Object.assign(speed, coasting ? coast(speed, target, delta) : { yaw: target, pitch: 0 });
      if (speed.yaw !== 0 || speed.pitch !== 0) {
        turn.yaw += speed.yaw * delta;
        turn.pitch += speed.pitch * delta;
        moving = true;
      }
    }
    // Past its limit the axis springs back.
    const limit = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, turn.pitch));
    if (limit !== turn.pitch && !drag) {
      turn.pitch += (limit - turn.pitch) * (1 - Math.exp(-delta * 9));
      speed.pitch = 0;
      if (Math.abs(limit - turn.pitch) < 0.0005) turn.pitch = limit;
      moving = true;
    }
    if (zoom !== zoomTo) {
      zoom += (zoomTo - zoom) * (still ? 1 : 1 - Math.exp(-delta * 10));
      if (Math.abs(zoom - zoomTo) < 0.0005) zoom = zoomTo;
      project();
      moving = true;
    }
    if (waiting) {
      leaving = still ? 1 : Math.min(1, leaving + delta / 0.32);
      if (leaving === 1) {
        lay(waiting);
        waiting = null;
        leaving = 0;
        over = lamp = -1;
        lifts.clear();
      }
      shared.gone.value = leaving * leaving;
      moving = true;
    }
    if (shared.clock.value < 3) {
      shared.clock.value += delta;
      air.material.uniforms.shown!.value = Math.min(1, air.material.uniforms.shown!.value + delta);
      moving = true;
    } else air.material.uniforms.shown!.value = 1;

    over = pointer.inside && !drag && taken < 0 ? under(pointer.x, pointer.y) : -1;
    canvas.style.cursor = drag?.moved ? 'grabbing' : over >= 0 ? 'pointer' : 'grab';
    if (over >= 0 && !lifts.has(over)) lifts.set(over, 0);
    if (lamp >= 0 && lamp !== taken && !lifts.has(lamp)) lifts.set(lamp, 0);
    for (const [i, value] of lifts) {
      // The open one is off the ball: it never lifts.
      const to = (i === over || i === lamp) && i !== taken ? 1 : 0;
      let next = value + (to - value) * (still ? 1 : 1 - Math.exp(-delta * 12));
      if (Math.abs(next - to) < 0.004) next = to;
      if (next === value) continue;
      if (next === 0) {
        lifts.delete(i);
        lower(i);
      } else {
        lifts.set(i, next);
        raise(i, next);
      }
      moving = true;
    }
    sync();

    if (!moving && !drag?.moved && !dirty) return;
    dirty = false;
    aim();
    options.onTurn(turn);
    renderer.render(scene, camera);
  };
  let dirty = true;

  /* ── What the visitor does ───────────────────────────────────────────── */

  type Drag = { x: number; y: number; time: number; moved: boolean; touch: boolean };
  let drag: Drag | null = null;
  const fingers = new Map<number, { x: number; y: number }>();
  let pinch = 0;

  /** Turns it as if this many pixels of it were pulled along. */
  const pull = (dx: number, dy: number) => {
    glide = null;
    const size = perRadian();
    turn.yaw += dx / size / Math.max(0.5, Math.cos(turn.pitch));
    const past = Math.abs(turn.pitch) > MAX_PITCH && Math.sign(dy) === Math.sign(turn.pitch);
    turn.pitch += (dy / size) * (past ? 0.25 : 1);
    dirty = true;
  };
  const onDown = (event: PointerEvent) => {
    if (event.button !== 0 || taken >= 0) return;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    swipe.reset();
    speed.yaw = speed.pitch = 0;
    glide = null;
    hold();
    moves = [{ time: event.timeStamp, ...turn }];
    if (fingers.size > 1) {
      pinch = 0;
      if (drag) drag.moved = true;
      return;
    }
    drag = {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      moved: false,
      touch: event.pointerType !== 'mouse',
    };
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.inside = event.target === canvas;
    }
    const finger = fingers.get(event.pointerId);
    if (!finger) return;
    finger.x = event.clientX;
    finger.y = event.clientY;
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()] as [typeof finger, typeof finger];
      const spread = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) zoomBy(spread / pinch);
      pinch = spread;
      return;
    }
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      drag.moved = true;
      canvas.setPointerCapture(event.pointerId);
    }
    pull(dx, dy);
    moves.push({ time: event.timeStamp, ...turn });
    if (moves.length > 24) moves = moves.slice(-12);
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.time = event.timeStamp;
  };
  /** Thrown: it spins on at once, and runs down into its slow turn the same way round. */
  const letGo = (thrown: Turn) => {
    speed.yaw = Math.max(-THROW_MAX, Math.min(THROW_MAX, thrown.yaw));
    speed.pitch = Math.max(-THROW_MAX, Math.min(THROW_MAX, thrown.pitch));
    if (Math.abs(speed.yaw) > DRIFT) {
      direction = Math.sign(speed.yaw);
      quietUntil = 0;
    }
  };
  const onUp = (event: PointerEvent) => {
    if (!fingers.delete(event.pointerId)) return;
    pinch = 0;
    hold();
    if (!drag || fingers.size) return;
    const { moved } = drag;
    drag = null;
    if (!moved) {
      if (event.type !== 'pointerup') return;
      const i = under(event.clientX, event.clientY);
      if (i >= 0) options.onOpen(dealt[cells[i]!.shot]!, i);
      return;
    }
    // Rested before letting go, it was put down, not thrown (throwSpeed is then nothing).
    letGo(still ? { yaw: 0, pitch: 0 } : throwSpeed(moves, event.timeStamp));
  };
  const onLeave = () => {
    pointer.inside = false;
  };
  const zoomBy = (by: number) => {
    zoomTo = Math.max(ZOOM.min, Math.min(ZOOM.max, zoomTo * by));
    hold();
  };
  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    if (taken >= 0) return;
    const unit = event.deltaMode === 1 ? 32 : 1;
    const [dx, dy] = [event.deltaX * unit, event.deltaY * unit];
    // Two fingers lifted throw it as a drag does; the system's own momentum is then left alone.
    const fingersOn = !still && wheelKind(event) === 'turn';
    if (!fingersOn) swipe.reset();
    const step = fingersOn ? swipe.add(event.timeStamp, dx, dy) : 'follow';
    if (step === 'glide') return;
    speed.yaw = speed.pitch = 0;
    hold();
    if (event.ctrlKey) return zoomBy(Math.exp(-dy * 0.01));
    wheeled = performance.now();
    // A plain wheel goes on round the globe once the axis is at its limit.
    const stuck = dx === 0 && Math.abs(turn.pitch) >= MAX_PITCH && dy * turn.pitch < 0;
    if (stuck) pull(-dy, 0);
    else pull(-dx, -dy);
    turn.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, turn.pitch));
    moves = [...moves.slice(-3), { time: event.timeStamp, ...turn }];
    // Over the last few moves only: it is slowing down already.
    if (step === 'let go') letGo(throwSpeed(moves, event.timeStamp));
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (taken >= 0) return;
    const step = CELL.width * 1.5;
    const by = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    }[event.key];
    if (by) {
      event.preventDefault();
      const from = glide ?? turn;
      glide = {
        yaw: from.yaw + by[0]!,
        pitch: Math.max(-MAX_PITCH, Math.min(MAX_PITCH, from.pitch + by[1]!)),
      };
      hold();
    } else if (event.key === '+' || event.key === '=') zoomBy(1.2);
    else if (event.key === '-') zoomBy(1 / 1.2);
  };

  const onVisibility = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    dirty = true;
    if (!document.hidden) frame = requestAnimationFrame(tick);
  };

  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  document.documentElement.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', onVisibility);

  const resize = (w: number, h: number) => {
    width = w;
    height = h;
    radius = globeRadius(w, h);
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(PIXELS / (w * h)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    project();
    dirty = true;
  };
  /**
   * Drawn at once, not at the next frame the loop allows (at rest only 30 a
   * second): the tile leaves the ball, or comes back to it, in the very frame
   * the viewer's picture takes over from it or hands it back.
   */
  const now = () => {
    aim();
    renderer.render(scene, camera);
  };
  const putBack = () => {
    // Back on the ball as lifted as it left; it sinks from there if the pointer has gone.
    if (taken >= 0 && takenLift > 0) {
      lifts.set(taken, takenLift);
      raise(taken, takenLift);
    }
    taken = -1;
    sync();
    now();
    dirty = true;
    wasHeld = false;
    hold();
  };

  resize(Math.max(1, canvas.clientWidth), Math.max(1, canvas.clientHeight));
  frame = requestAnimationFrame(tick);

  return {
    deal(next) {
      if (cells.length === 0) lay(next);
      else waiting = next;
      dirty = true;
    },
    face(shot) {
      const i = nearestOf(cells, dealt.indexOf(shot), turn);
      if (i < 0) return;
      lamp = i;
      glide = turnTo(cells[i]!, turn);
      speed.yaw = speed.pitch = 0;
    },
    unlight() {
      lamp = -1;
      hold();
    },
    take(shot, cell) {
      const i = cell ?? nearestOf(cells, dealt.indexOf(shot), turn);
      takenLift = lifts.get(i) ?? 0;
      taken = i;
      speed.yaw = speed.pitch = 0;
      lower(i);
      lifts.delete(i);
      sync();
      now();
      if (i < 0) return;
      // Stepping on to another shot, the globe turns along behind it.
      if (wasHeld) glide = turnTo(cells[i]!, turn);
      wasHeld = true;
      dirty = true;
    },
    putBack,
    window() {
      const cell = cells[taken];
      if (!cell) return null;
      if (glide) Object.assign(turn, glide);
      glide = null;
      dirty = true;
      aim();
      const { lat, lon } = cell;
      const n = new Vector3(
        Math.cos(lat) * Math.sin(lon),
        Math.sin(lat),
        Math.cos(lat) * Math.cos(lon),
      );
      const e = new Vector3(Math.cos(lon), 0, -Math.sin(lon));
      const u = new Vector3().crossVectors(n, e);
      // Where it is drawn, as lifted as it was when it was taken (the vertex shader's sums).
      const grow = 1 + POP * takenLift;
      const at = (x: number, y: number) => {
        const p = n
          .clone()
          .addScaledVector(e, x * grow)
          .addScaledVector(u, y * grow)
          .normalize()
          .applyMatrix3(shared.turn.value);
        p.z += 0.06 * takenLift;
        p.project(camera);
        return { x: ((p.x + 1) / 2) * width, y: ((1 - p.y) / 2) * height };
      };
      // The tile is the picture, whole.
      const [left, right] = [at(-CELL.width / 2, 0), at(CELL.width / 2, 0)];
      const centre = at(0, 0);
      const across = Math.hypot(right.x - left.x, right.y - left.y);
      return { cx: centre.x, cy: centre.y, w: across, h: (across * CELL.height) / CELL.width };
    },
    resize,
    dispose() {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
      clear();
      for (const mesh of copies) mesh.geometry.dispose();
      patch.dispose();
      for (const material of faces.flat()) material.dispose();
      for (const picture of pictures) picture.dispose();
      air.geometry.dispose();
      air.material.dispose();
      renderer.dispose();
    },
  };
}
