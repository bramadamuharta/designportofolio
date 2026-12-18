/**
 * The universe's GLSL. Everything is drawn in linear light into a half-float
 * picture, where a value over 1 is brighter than white: the bloom spreads it,
 * and the output step brings it back to the screen's range.
 *
 * The Sun is at the origin, so the light on anything comes from −position.
 */

/** Value noise and its octaves, shared by the Sun, the sky and its nebulae. */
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
    for (int i = 0; i < OCTAVES; i++) {
      sum += amp * noise(p);
      p = p * 2.03 + 7.1;
      amp *= 0.5;
    }
    return sum;
  }
`;

/**
 * The direction the light comes from, bent for the eye. Truly backlit, a planet
 * between the camera and the Sun would be a black disc, and one beyond the Sun
 * a flat full one. Bent toward the viewer the first shows a broad crescent,
 * bent aside the second shows a shaded edge; the shade still falls away from
 * the Sun on screen.
 */
const light = /* glsl */ `
  vec3 lightOn(vec3 centre) {
    vec3 sun = normalize(-centre);
    vec3 eye = normalize(cameraPosition - centre);
    float front = dot(sun, eye);
    vec3 aside = sun - front * eye;
    aside /= length(aside) + 0.03;
    return normalize(
      sun + eye * 0.84 * (1.0 - smoothstep(-0.6, 0.2, front)) + aside * 1.15 * smoothstep(0.2, 0.9, front));
  }
`;

/* ── The Sun ────────────────────────────────────────────────────────────── */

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

/** The Sun's map, stirred by moving noise: boiling grain, a hot even face, a deep orange limb. */
export const sunFragment = /* glsl */ `
  #define OCTAVES 4
  uniform sampler2D map;
  uniform float time;
  uniform float heat;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;
  ${noise}
  void main() {
    vec3 p = normalize(vLocal);
    float slow = fbm(p * 3.0 + vec3(time * 0.04, time * 0.03, -time * 0.035));
    float grain = fbm(p * 14.0 + slow * 2.0 + vec3(0.0, time * 0.09, 0.0));
    vec3 surface = texture2D(map, vUv + (slow - 0.5) * 0.025).rgb;
    // Its light and dark more than its hue, which turns green when dimmed.
    surface = mix(vec3(dot(surface, vec3(0.4, 0.5, 0.1))), surface, 0.25);
    float facing = clamp(dot(vNormal, vView), 0.0, 1.0);
    // From afar a white-hot lamp; close up (heat near 0.3) an orange fire.
    vec3 core = mix(vec3(1.0, 0.46, 0.10), vec3(1.0, 0.84, 0.58), smoothstep(0.35, 0.9, heat));
    vec3 fire = mix(vec3(1.0, 0.20, 0.02), core, pow(facing, 0.6));
    float cells = mix(pow(smoothstep(0.22, 0.72, grain), 1.5) * 1.5, 1.0, smoothstep(0.35, 0.9, heat));
    vec3 colour = fire * (0.5 + surface * 1.3) * (0.35 + cells * 1.1) * mix(1.4, 2.0, facing) * heat;
    gl_FragColor = vec4(colour, 1.0);
  }
`;

/**
 * The Sun's star: a glare with rays, always facing the lens and sized on the
 * screen rather than in space. Drawn over everything; scene.ts dims it when a
 * planet passes in front of the Sun.
 */
export const flareVertex = /* glsl */ `
  uniform float reach;
  uniform float aspect;
  varying vec2 vAt;
  void main() {
    vAt = position.xy;
    vec4 centre = projectionMatrix * viewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    centre.xy += position.xy * reach * vec2(1.0 / aspect, 1.0) * centre.w;
    // At the very front, whatever lies between.
    gl_Position = vec4(centre.xy, 0.0, centre.w);
  }
`;

export const flareFragment = /* glsl */ `
  uniform vec3 colour;
  uniform float strength;
  uniform float disc;
  uniform float lamp;
  uniform float time;
  varying vec2 vAt;
  float wave(float a, float t) {
    return 0.5 + 0.5 * sin(a * 23.0 + 1.7 * sin(a * 7.0 + t) + t * 0.6);
  }
  /* One pair of opposite rays: thin, tapering, along the direction of angle. */
  float ray(vec2 p, float angle, float width, float length_) {
    vec2 d = vec2(cos(angle), sin(angle));
    float across = abs(p.x * d.y - p.y * d.x);
    float along = abs(dot(p, d));
    float taper = max(0.0, 1.0 - along / length_);
    return exp(-across / (width * (0.25 + taper))) * taper * taper;
  }
  void main() {
    float r = length(vAt);
    if (r > 1.0) discard;
    float edge = 1.0 - smoothstep(0.45, 1.0, r);
    float a = atan(vAt.y, vAt.x);
    float glare = disc / (r + disc * 0.9);
    float halo = glare * glare * 0.15 + 0.009 * exp(-r * 2.6);
    // The disc's own edge melts into the glare.
    halo += 0.5 * exp(-max(r - disc * 0.9, 0.0) / (disc * 0.2));
    // Many faint hairs of light, uneven round the circle.
    float hairs = pow(wave(a, time * 0.12) * wave(a * 2.0 + 1.3, -time * 0.09), 2.0);
    halo += hairs * 0.13 * exp(-r * 5.5) * smoothstep(0.0, disc * 2.0, r);
    float breath = 0.92 + 0.08 * sin(time * 0.35);
    float star =
      ray(vAt, 0.12, 0.0060, 0.98 * breath) +
      ray(vAt, 1.69, 0.0060, 0.80 * breath) * 0.9 +
      ray(vAt, 0.90, 0.0045, 0.50) * 0.6 +
      ray(vAt, 2.48, 0.0045, 0.44) * 0.6 +
      ray(vAt, 0.50, 0.0035, 0.28) * 0.4 +
      ray(vAt, 2.08, 0.0035, 0.30) * 0.4;
    vec3 hot = mix(colour, vec3(1.0), 0.55);
    vec3 light = mix(colour, vec3(1.0, 0.86, 0.68), clamp(halo * 1.6, 0.0, 1.0)) * halo + hot * star * 0.42;
    // Close up (lamp near 0) the glare stays off the Sun's own face.
    light *= max(lamp, smoothstep(disc * 0.9, disc * 1.02, r));
    gl_FragColor = vec4(light * edge * strength, 1.0);
  }
`;

/** The lens's own reflections: faint discs on the line through the middle of the picture. */
export const ghostVertex = /* glsl */ `
  attribute float along;
  attribute float size;
  attribute vec3 tint;
  uniform vec2 sun;
  uniform float aspect;
  varying vec2 vAt;
  varying vec3 vTint;
  void main() {
    vAt = position.xy;
    vTint = tint;
    vec2 centre = sun * along;
    gl_Position = vec4(centre + position.xy * size * vec2(1.0 / aspect, 1.0), 0.0, 1.0);
  }
`;

export const ghostFragment = /* glsl */ `
  uniform float strength;
  varying vec2 vAt;
  varying vec3 vTint;
  void main() {
    float r = length(vAt);
    float body = 1.0 - smoothstep(0.82, 1.0, r);
    float rim = smoothstep(0.55, 0.92, r);
    gl_FragColor = vec4(vTint * body * (0.35 + 0.65 * rim) * strength, 1.0);
  }
`;

/* ── The planets ────────────────────────────────────────────────────────── */

export const planetVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec3 vLight;
  ${light}
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vLight = lightOn((modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * A planet: its map, relief read from the map's own light and dark, a soft
 * terminator and the air's haze along the limb. With EARTH it also has clouds,
 * their shade on the ground, the Sun's glint on the sea and a warm twilight.
 */
export const planetFragment = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 sunlight;
  uniform vec3 air;
  uniform float haze;
  uniform float relief;
  #ifdef EARTH
    uniform sampler2D clouds;
    uniform float drift;
  #endif
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec3 vLight;

  float grey(vec3 c) { return dot(c, vec3(0.3, 0.6, 0.1)); }

  /* The surface tipped by its own brightness, as a height map would tip it. The
     map is read at the next pixel over and down: a plain dFdx of the height is
     shared by four pixels, and showed as small squares. */
  vec3 tipped(vec3 n, float height, float amount) {
    float over = grey(texture2D(map, vUv + dFdx(vUv)).rgb) - height;
    float down = grey(texture2D(map, vUv + dFdy(vUv)).rgb) - height;
    vec3 px = dFdx(vWorld);
    vec3 py = dFdy(vWorld);
    vec3 r1 = cross(py, n);
    vec3 r2 = cross(n, px);
    float det = dot(px, r1);
    vec3 slope = sign(det) * (over * r1 + down * r2);
    return normalize(abs(det) * n - amount * slope);
  }

  void main() {
    vec3 ground = texture2D(map, vUv).rgb;
    vec3 n = normalize(vNormal);
    vec3 l = normalize(vLight);
    vec3 v = normalize(cameraPosition - vWorld);
    float height = dot(n, l);
    vec3 m = relief > 0.0 ? tipped(n, grey(ground), relief) : n;
    float lit = clamp(dot(m, l) * 1.08 + 0.03, 0.0, 1.0) * smoothstep(-0.12, 0.1, height);
    float rim = 1.0 - clamp(dot(n, v), 0.0, 1.0);
    vec3 colour;

    #ifdef EARTH
      vec2 sky = vUv + vec2(drift, 0.0);
      float cover = smoothstep(0.03, 0.64, texture2D(clouds, sky).r);
      float shade = smoothstep(0.03, 0.64, texture2D(clouds, sky + vec2(0.004, 0.003)).r);
      float sea = smoothstep(0.004, 0.05, ground.b - max(ground.r, ground.g * 0.8));
      vec3 land = pow(ground, vec3(0.92)) * 1.25;
      vec3 water = ground * vec3(0.55, 0.95, 1.35) + vec3(0.0, 0.006, 0.018);
      vec3 base = mix(land, water, sea) * (1.0 - 0.5 * shade);
      vec3 h = normalize(l + v);
      float shine = max(dot(n, h), 0.0);
      float glint = (pow(shine, 260.0) * 0.55 + pow(shine, 30.0) * 0.2) * sea * (1.0 - cover);
      colour = mix(base, vec3(0.92, 0.95, 1.0), cover) * sunlight * lit;
      colour += sunlight * vec3(1.0, 0.86, 0.66) * glint * smoothstep(0.0, 0.25, height);
      // Twilight: the light reddens where the Sun is setting.
      float dusk = smoothstep(-0.10, 0.04, height) * (1.0 - smoothstep(0.04, 0.26, height));
      colour *= mix(vec3(1.0), vec3(1.25, 0.82, 0.6), dusk);
      // Moonlight, so the night side is a shape and not a hole.
      colour += (ground * 0.6 + cover * 0.10) * vec3(0.10, 0.17, 0.32) * 0.3;
    #else
      colour = ground * sunlight * lit + ground * 0.012;
    #endif

    float day = smoothstep(-0.28, 0.45, height);
    colour += air * haze * (pow(rim, 3.2) * 1.1 + 0.05) * day;
    gl_FragColor = vec4(colour, 1.0);
  }
`;

export const airVertex = /* glsl */ `
  uniform float radius;
  varying vec3 vWorld;
  varying vec3 vCentre;
  varying vec3 vLight;
  varying float vRadius;
  ${light}
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vCentre = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vRadius = radius * length(modelMatrix[0].xyz);
    vLight = lightOn(vCentre);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * The air beyond a planet's edge, by how high the line of sight passes over
 * the ground: bright against the limb, thinning outward, only where day is.
 */
export const airFragment = /* glsl */ `
  uniform vec3 air;
  uniform float strength;
  uniform float depth;
  varying vec3 vWorld;
  varying vec3 vCentre;
  varying vec3 vLight;
  varying float vRadius;
  void main() {
    vec3 ray = normalize(vWorld - cameraPosition);
    vec3 to = vCentre - cameraPosition;
    vec3 closest = dot(to, ray) * ray - to;
    float over = max(length(closest) / vRadius - 1.0, 0.0);
    float lit = smoothstep(-0.45, 0.55, dot(normalize(closest), normalize(vLight)));
    float thin = exp(-over / depth);
    vec3 colour = mix(air, vec3(1.0), 0.35 * thin * thin);
    gl_FragColor = vec4(colour * thin * lit * lit * strength, 1.0);
  }
`;

/** Saturn's ring: its map by radius, lit through, with the planet's shade across it. */
export const ringVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  varying vec3 vCentre;
  varying vec3 vLight;
  varying float vScale;
  ${light}
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vCentre = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vScale = length(modelMatrix[0].xyz);
    vLight = lightOn(vCentre);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const ringFragment = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 sunlight;
  uniform float radius;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying vec3 vCentre;
  varying vec3 vLight;
  varying float vScale;
  void main() {
    vec4 ring = texture2D(map, vec2(vUv.x, 0.5));
    vec3 from = vWorld - vCentre;
    float along = dot(from, vLight);
    float off = length(from - along * vLight) / (radius * vScale);
    float shade = along < 0.0 ? smoothstep(0.94, 1.04, off) : 1.0;
    gl_FragColor = vec4(ring.rgb * sunlight * 0.9 * mix(0.04, 1.0, shade), ring.a);
  }
`;

/** An orbit's thin line, fading where it passes the camera and when far away. */
export const orbitVertex = /* glsl */ `
  varying float vFade;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vFade = smoothstep(8.0, 70.0, -view.z) * mix(1.0, 0.45, smoothstep(150.0, 600.0, -view.z));
    gl_Position = projectionMatrix * view;
  }
`;

export const orbitFragment = /* glsl */ `
  uniform vec3 colour;
  uniform float opacity;
  varying float vFade;
  void main() {
    gl_FragColor = vec4(colour, opacity * vFade);
  }
`;

/* ── Dust and rocks ─────────────────────────────────────────────────────── */

/** Grains of the disc, each going round the Sun, now and then catching the light. */
export const dustVertex = /* glsl */ `
  attribute vec4 grain; // distance, angle, height, size
  attribute float phase;
  uniform float time;
  uniform float pixelRatio;
  uniform float focal;
  varying float vLight;
  varying float vWarm;
  void main() {
    float turn = grain.y + time * 0.6 / pow(grain.x, 0.8);
    vec3 at = vec3(cos(turn) * grain.x, grain.z, sin(turn) * grain.x);
    vec4 view = viewMatrix * vec4(at, 1.0);
    float size = grain.w * focal * pixelRatio / -view.z;
    float shown = clamp(size, 1.3 * pixelRatio, 3.6 * pixelRatio);
    float spark = pow(0.5 + 0.5 * sin(time * (0.25 + phase) + phase * 90.0), 24.0);
    vWarm = exp(-grain.x / 90.0);
    vLight = min(1.0, size / shown) * (0.5 + 2.4 * vWarm) * (0.55 + 3.5 * spark);
    vLight *= smoothstep(3.0, 26.0, -view.z) * (1.0 - smoothstep(900.0, 2200.0, -view.z));
    gl_PointSize = shown;
    gl_Position = projectionMatrix * view;
  }
`;

export const dustFragment = /* glsl */ `
  uniform vec3 near;
  uniform vec3 far;
  varying float vLight;
  varying float vWarm;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float soft = max(0.0, 1.0 - d);
    gl_FragColor = vec4(mix(far, near, sqrt(vWarm)) * vLight * soft * soft, 1.0);
  }
`;

export const discVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * The disc as a sheet of haze: lanes and gaps round the Sun, thicker to the
 * eye the lower it is looked along, warm in the middle and cold outside.
 */
export const discFragment = /* glsl */ `
  uniform sampler2D grain;
  uniform vec3 near;
  uniform vec3 far;
  uniform float time;
  uniform float outer;
  varying vec3 vWorld;
  void main() {
    float r = length(vWorld.xz);
    vec3 to = vWorld - cameraPosition;
    float away = length(to);
    float slant = 1.0 / (abs(to.y / away) + 0.07);
    // Wound up by the orbits: the inner haze has turned further.
    float wind = 2.6 * log(r + 1.0) - time * 0.004;
    mat2 turn = mat2(cos(wind), -sin(wind), sin(wind), cos(wind));
    vec2 at = turn * vWorld.xz;
    float cloud = texture2D(grain, at / 260.0).r * 0.65 + texture2D(grain, at / 90.0).r * 0.35;
    float lanes = texture2D(grain, vec2(r / 170.0, 0.37)).r;
    float thick = smoothstep(0.25, 0.8, cloud) * mix(0.35, 1.15, lanes);
    float fall = exp(-r / 48.0) * 0.8 + exp(-r / 210.0) * 0.15;
    fall *= smoothstep(8.0, 22.0, r) * (1.0 - smoothstep(outer * 0.6, outer, r));
    fall *= smoothstep(6.0, 90.0, away) * (1.0 - smoothstep(900.0, 2600.0, away));
    vec3 colour = mix(far, near, exp(-r / 120.0));
    gl_FragColor = vec4(colour * thick * fall * slant * 0.052, 1.0);
  }
`;

/** Asteroids: instanced rocks, each tumbling about its own axis. */
export const rockVertex = /* glsl */ `
  attribute vec4 tumble; // axis, speed
  uniform float time;
  varying vec3 vWorld;
  varying vec3 vLight;
  varying float vShade;
  ${light}
  void main() {
    float a = time * tumble.w;
    vec3 p = position * cos(a) + cross(tumble.xyz, position) * sin(a)
      + tumble.xyz * dot(tumble.xyz, position) * (1.0 - cos(a));
    vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.0);
    vec3 centre = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vWorld = world.xyz;
    vLight = lightOn(centre);
    vShade = 0.75 + 0.5 * fract(tumble.w * 91.0);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const rockFragment = /* glsl */ `
  uniform vec3 colour;
  uniform vec3 sunlight;
  varying vec3 vWorld;
  varying vec3 vLight;
  varying float vShade;
  void main() {
    vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    float lit = max(dot(n, normalize(vLight)), 0.0);
    gl_FragColor = vec4(colour * vShade * (sunlight * lit + 0.015), 1.0);
  }
`;

/* ── The sky ────────────────────────────────────────────────────────────── */

export const bakeVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * The sky behind the stars, painted once into a texture: the Milky Way's
 * photograph, a band of unresolved starlight with dark lanes through it, and
 * thin cold and warm gas along it.
 */
export const bakeFragment = /* glsl */ `
  #define OCTAVES 6
  uniform sampler2D map;
  uniform vec3 pole;
  uniform vec3 cold;
  uniform vec3 warm;
  varying vec2 vUv;
  ${noise}
  void main() {
    float phi = vUv.x * 6.2831853;
    float theta = (1.0 - vUv.y) * 3.1415927;
    vec3 d = vec3(-cos(phi) * sin(theta), cos(theta), sin(phi) * sin(theta));
    float bend = (fbm(d * 2.2) - 0.5) * 0.35;
    float off = dot(d, pole) + bend;
    float band = exp(-off * off * 14.0);
    float core = exp(-off * off * 90.0);
    float gas = smoothstep(0.40, 0.80, fbm(d * 4.1 + 4.0));
    float wisps = smoothstep(0.40, 0.80, fbm(d * 10.0 + fbm(d * 4.0) * 2.4));
    float lanes = smoothstep(0.44, 0.62, fbm(d * 8.0 + fbm(d * 5.0) * 1.6 + 11.0)) * core;
    vec3 photo = texture2D(map, vUv).rgb;
    vec3 colour = photo * photo * 0.5;
    colour += cold * (band * 0.016 + band * gas * wisps * 0.10 + band * wisps * 0.035);
    colour += warm * (core * 0.026 + core * wisps * 0.085);
    colour *= 1.0 - 0.8 * lanes;
    colour += cold * 0.0022;
    gl_FragColor = vec4(colour, 1.0);
  }
`;

export const starVertex = /* glsl */ `
  attribute float size;
  attribute float phase;
  uniform float time;
  uniform float pixelRatio;
  varying vec3 vColour;
  void main() {
    float twinkle = 0.82 + 0.18 * sin(time * (0.5 + phase) + phase * 40.0);
    vColour = color * twinkle;
    gl_PointSize = size * pixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const starFragment = /* glsl */ `
  uniform float strength;
  varying vec3 vColour;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float soft = max(0.0, 1.0 - d);
    gl_FragColor = vec4(vColour * soft * soft * strength, 1.0);
  }
`;

/**
 * The warp: stars streaming past in the camera's own space. Each is a thin
 * quad from its head back along its path, so it can be wider than a line.
 */
export const streakVertex = /* glsl */ `
  attribute vec4 star; // angle, distance from the axis, depth, brightness
  uniform float travel;
  uniform float stretch;
  uniform float span;
  uniform vec2 screen;
  uniform float width;
  varying float vLight;
  varying float vAlong;
  void main() {
    float z = -mod(star.z - travel, span) - 1.0;
    vec3 head = vec3(cos(star.x) * star.y, sin(star.x) * star.y, z);
    vec4 a = projectionMatrix * vec4(head, 1.0);
    vec4 b = projectionMatrix * vec4(head.xy, z - stretch, 1.0);
    vec2 pa = a.xy / a.w * screen;
    vec2 pb = b.xy / b.w * screen;
    vec2 d = pa - pb;
    float size = width * (0.5 + star.w);
    d = length(d) < 0.001 ? vec2(1.0, 0.0) : normalize(d);
    vec4 at = position.y < 0.5 ? a : b;
    vec2 side = vec2(-d.y, d.x) * position.x * size;
    // A star at rest is still a dot as long as it is wide.
    vec2 cap = d * (position.y < 0.5 ? size : -size);
    at.xy += (side + cap) / screen * at.w;
    vAlong = position.y;
    vLight = star.w * smoothstep(0.0, 0.18, 1.0 + z / span) * smoothstep(1.0, 14.0, -z);
    gl_Position = at;
  }
`;

export const streakFragment = /* glsl */ `
  uniform vec3 cold;
  uniform vec3 hot;
  uniform float strength;
  varying float vLight;
  varying float vAlong;
  void main() {
    float head = 1.0 - vAlong;
    gl_FragColor = vec4(mix(cold, hot, head * head) * head * vLight * strength, 1.0);
  }
`;

/* ── The last step, onto the screen ─────────────────────────────────────── */

/**
 * Spliced into three's output shader: colours pulled apart toward the edges
 * during the warp, the corners a little darker, and a fine grain that keeps
 * the dark slopes of light from showing steps.
 */
export const outputHead = /* glsl */ `
  uniform float warp;
  uniform float seed;
  vec4 pulled(sampler2D picture, vec2 at) {
    vec2 out_ = (at - 0.5) * warp * 0.007;
    return vec4(
      texture2D(picture, at - out_).r,
      texture2D(picture, at).g,
      texture2D(picture, at + out_).b,
      1.0);
  }
  void main() {
`;
export const outputTail = /* glsl */ `
    vec2 corner = vUv - 0.5;
    gl_FragColor.rgb *= 1.0 - 0.38 * smoothstep(0.16, 0.66, dot(corner, corner) * 1.15);
    float grit = fract(sin(dot(gl_FragCoord.xy + seed, vec2(12.9898, 78.233))) * 43758.5453);
    gl_FragColor.rgb += (grit - 0.5) / 128.0;
  }
`;
