import type { Box } from './cover';
import type { Field } from './field';
import { rampAt } from './ramp';

/**
 * Paints heat. One WebGL canvas off the page draws every picture, which is then copied
 * onto the canvas that shows it, so any number of them need one context only.
 */
const vertex = `#version 300 es
in vec2 at;
void main() { gl_Position = vec4(at, 0., 1.); }`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D picture, touched, ramp;
uniform vec4 box;
uniform vec2 size;
uniform float warmth, risen;
out vec4 colour;
float noise(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 here = px / size;
  vec2 q = (here - box.xy) / box.zw;
  float inside = step(0., q.x) * step(0., q.y) * step(q.x, 1.) * step(q.y, 1.);
  vec2 hand = texture(touched, here).rg;
  float heat = texture(picture, q).r * inside;
  // What is still hidden is as cold as the floor round it.
  heat = mix(heat, min(heat, .22), hand.g);
  // The warmest shows first.
  heat = max(0., heat * warmth - (1. - risen)) + hand.r;
  float grain = noise(px) + noise(px + 71.7) - 1.;
  colour = vec4(texture(ramp, vec2(heat + grain * .045, .5)).rgb, 1.);
  colour.rgb *= 1. + (noise(px + 13.1) - .5) * .12;
}`;

interface Stove {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  uniforms: Record<'box' | 'size' | 'warmth' | 'risen', WebGLUniformLocation | null>;
  touched: WebGLTexture;
}
export interface HeatPicture {
  texture: WebGLTexture;
  ratio: number;
}

let stove: Stove | null | undefined;
const pictures = new Map<string, Promise<HeatPicture>>();
const lost = new Set<() => void>();

/** Calls back when the browser takes the graphics away: the page then shows its stills. */
export function whenLost(call: () => void): () => void {
  lost.add(call);
  return () => lost.delete(call);
}

function texture(gl: WebGL2RenderingContext, unit: number, filter: number): WebGLTexture {
  const made = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, made);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  for (const way of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, way, filter);
  return made;
}

function build(): Stove | null {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'at');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  const place = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(place('picture'), 0);
  gl.uniform1i(place('touched'), 1);
  gl.uniform1i(place('ramp'), 2);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const touched = texture(gl, 1, gl.LINEAR);
  texture(gl, 2, gl.LINEAR);
  const colours = new Uint8Array(512 * 3);
  for (let i = 0; i < 512; i++) colours.set(rampAt(i / 511), i * 3);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, 512, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, colours);

  canvas.addEventListener('webglcontextlost', () => {
    stove = null;
    pictures.clear();
    lost.forEach((call) => call());
  });
  return {
    canvas,
    gl,
    touched,
    uniforms: {
      box: place('box'),
      size: place('size'),
      warmth: place('warmth'),
      risen: place('risen'),
    },
  };
}

/** Whether this browser can paint heat at all. */
export const stoveWorks = () => (stove ??= stove === null ? null : build()) !== null;

/** Fetches a picture's heat, once. */
export function heatOf(url: string): Promise<HeatPicture> {
  const known = pictures.get(url);
  if (known) return known;
  const made = (async () => {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!stove) throw new Error('no stove');
    const { gl } = stove;
    const own = texture(gl, 0, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
    return { texture: own, ratio: image.naturalWidth / image.naturalHeight };
  })();
  pictures.set(url, made);
  made.catch(() => pictures.delete(url));
  return made;
}

export interface Painting {
  picture: HeatPicture;
  /** Where the picture lies, in parts of the glass. */
  box: Box;
  warmth: number;
  risen: number;
  field: Field;
  /** How much of each of the field's cells is still hidden, 0 to 1. */
  hidden: Float32Array | null;
}

let cells = new Uint8Array(0);

/** Paints the whole of `target`. */
export function paint(target: CanvasRenderingContext2D, what: Painting) {
  if (!stove) return;
  const { canvas, gl, uniforms, touched } = stove;
  const { width, height } = target.canvas;
  if (canvas.width < width || canvas.height < height) {
    canvas.width = Math.max(canvas.width, width);
    canvas.height = Math.max(canvas.height, height);
  }
  const { cols, rows, heat } = what.field;
  if (cells.length < cols * rows * 2) cells = new Uint8Array(cols * rows * 2);
  for (let i = 0; i < cols * rows; i++) {
    cells[i * 2] = heat[i]! * 255;
    cells[i * 2 + 1] = what.hidden ? what.hidden[i]! * 255 : 0;
  }
  gl.viewport(0, 0, width, height);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, what.picture.texture);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, touched);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, cols, rows, 0, gl.RG, gl.UNSIGNED_BYTE, cells);
  gl.uniform4f(uniforms.box, what.box.x, what.box.y, what.box.w, what.box.h);
  gl.uniform2f(uniforms.size, width, height);
  gl.uniform1f(uniforms.warmth, what.warmth);
  gl.uniform1f(uniforms.risen, what.risen);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  target.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, width, height);
}
