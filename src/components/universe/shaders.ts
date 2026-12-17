/**
 * The universe's GLSL: the sun's moving surface, the thin lit rim of air on
 * each planet, and the stars as soft round points.
 */

/** A small 3D value noise, shared by the sun's surface. */
const noise = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float sum = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      sum += amp * noise(p);
      p *= 2.03;
      amp *= 0.5;
    }
    return sum;
  }
`;

export const sunVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;
  void main() {
    vUv = uv;
    vLocal = position;
    vec4 world = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-world.xyz);
    gl_Position = projectionMatrix * world;
  }
`;

/** The sun's map, stirred by moving noise, brighter at the centre of the disc. */
export const sunFragment = /* glsl */ `
  uniform sampler2D map;
  uniform float time;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;
  ${noise}
  void main() {
    vec3 p = normalize(vLocal) * 3.0;
    float churn = fbm(p + vec3(time * 0.05, time * 0.03, -time * 0.04));
    vec2 uv = vUv + (churn - 0.5) * 0.02;
    vec3 surface = texture2D(map, uv).rgb;
    float facing = clamp(dot(vNormal, vView), 0.0, 1.0);
    float limb = pow(facing, 0.45);
    vec3 colour = surface * (1.1 + churn * 0.9) * mix(0.55, 1.45, limb);
    gl_FragColor = vec4(colour, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const rimVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * The air around a planet, drawn on the back faces of a slightly larger
 * sphere: brightest against the planet's edge, fading to nothing outward, and
 * only on the side the sun lights (the sun is at the origin).
 */
export const rimFragment = /* glsl */ `
  uniform vec3 colour;
  uniform float strength;
  uniform float reach;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec3 view = normalize(cameraPosition - vWorld);
    vec3 light = normalize(-vWorld);
    float halo = smoothstep(0.0, reach, -dot(vNormal, view));
    float lit = smoothstep(-0.35, 0.5, dot(vNormal, light));
    gl_FragColor = vec4(colour, halo * halo * lit * strength);
    #include <colorspace_fragment>
  }
`;

export const starVertex = /* glsl */ `
  attribute float size;
  attribute float phase;
  uniform float time;
  uniform float pixelRatio;
  varying vec3 vColour;
  varying float vTwinkle;
  void main() {
    vColour = color;
    vTwinkle = 0.82 + 0.18 * sin(time * (0.6 + phase) + phase * 40.0);
    gl_PointSize = size * pixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const starFragment = /* glsl */ `
  varying vec3 vColour;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColour * vTwinkle, core * core);
  }
`;

/** An orbit's line, fading out where it passes close to the camera. */
export const orbitVertex = /* glsl */ `
  varying float vNear;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vNear = smoothstep(3.0, 30.0, -view.z);
    gl_Position = projectionMatrix * view;
  }
`;

export const orbitFragment = /* glsl */ `
  uniform vec3 colour;
  uniform float opacity;
  varying float vNear;
  void main() {
    gl_FragColor = vec4(colour, opacity * vNear);
    #include <colorspace_fragment>
  }
`;

/** Turns a square point into a soft round one (spliced into PointsMaterial). */
export const dotFragment = /* glsl */ `
  #include <clipping_planes_fragment>
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
`;
