/** What the ground, the models and the sprites share: the light, the grain, and the air between them and us */
const COMMON = /* glsl */ `
precision highp float;
uniform sampler2D uGrain;
uniform float uDot;      // pixels of the screen in one of the drawing
uniform float uMetres;   // metres in one unit
uniform vec3 uSun;
uniform vec3 uCam;       // from the station, in units
uniform float uRadius;   // of the Earth, in units

const vec3 WARM = vec3(.957, .863, .710);
const vec3 PALE = vec3(.765, .843, .835);
const vec3 BLUE = vec3(.365, .592, .706);
const vec3 SPACE = vec3(.058, .064, .125);

float grain() { return texture(uGrain, gl_FragCoord.xy / (256. * uDot)).r; }
/** A tone that dissolves in grain, like chalk, and never in a smooth gradient */
float chalk(float amount, float n) { return mix(amount, smoothstep(n - .16, n + .16, amount * 1.32 - .16), .72); }
/** The air is paler towards the sun, and blue from very high */
vec3 air(vec3 dir) {
  float to = dot(normalize(dir.xy + 1e-5), normalize(uSun.xy)) * .5 + .5;
  vec3 low = mix(PALE, WARM, .25 + .7 * to * to);
  return mix(low, BLUE * 1.12, smoothstep(2e4, 1.5e6, uMetres));
}
/** How much air there is before something at that many metres, seen at that angle from straight up */
float haze(float metres, float slope) {
  float all = 9000. / (max(slope, 0.) + .028);
  return 1. - exp(-metres * all / (metres + all) / 62000.);
}
`;

export const SCREEN_VERTEX = /* glsl */ `
out vec2 vAt;
void main() { vAt = position.xy; gl_Position = vec4(position.xy, 1., 1.); }
`;

/**
 * The ground, the sea, the clouds, the sky and the Moon, all in one drawing.
 * Each pixel looks for the place of the Earth that it sees, from one metre away or from the Moon, with the same sum:
 * there is no moment in which one Earth takes the place of another.
 */
export const WORLD_FRAGMENT = /* glsl */ `
${COMMON}
in vec2 vAt;
out vec4 outColor;
uniform sampler2D uGround[7];
uniform sampler2D uEarth;
uniform sampler2D uClouds;
uniform sampler2D uMoon;
uniform vec3 uAhead, uUpward;
uniform float uShift;    // the Earth goes up a little, to make room for the Moon
uniform vec2 uLens;      // half of the picture, as tangents
uniform mat3 uPlace;     // from the ground of the station to the axis of the Earth
uniform mat3 uTurn, uCloudTurn;
uniform float uTexels;   // of each painting of the ground
uniform float uMoonIn, uTurned, uReady, uCloudsHere;
uniform vec3 uHer;       // where the car is in the picture, and how much of the mark can be seen
uniform vec2 uSize;

const float PI = 3.14159265;

vec2 lonlat(vec3 n) { return vec2(atan(n.y, n.x) / (2. * PI) + .5, .5 + asin(clamp(n.z, -1., 1.)) / PI); }
/** Reads a map of the world without a line where its two edges meet */
vec4 world(sampler2D map, vec2 at, vec2 dx, vec2 dy) { return textureGrad(map, at, dx, dy); }

vec3 paint(vec3 c, sampler2D map, float wide, vec2 m, vec2 gx, vec2 gy, float dotted, float n) {
  float edge = 2. * max(abs(m.x), abs(m.y)) / wide;
  if (edge > .98) return c;
  float coarse = wide * 5. / uTexels;                     // a dot of the next painting
  float w = smoothstep(.98, .62, edge) * (1. - smoothstep(2., 4., dotted / coarse));
  if (w <= 0.) return c;
  return mix(c, textureGrad(map, m / wide + .5, gx / wide, gy / wide).rgb, w);
}

/** The noise of the grain, big and soft: to break up the edge of the clouds from near */
float puff(vec2 m, float size) { return texture(uGrain, m / size / 256.).g; }

void main() {
  float n = grain();
  vec3 right = normalize(cross(uAhead, uUpward));
  vec3 dir = normalize(uAhead + right * vAt.x * uLens.x + uUpward * (vAt.y - uShift) * uLens.y);
  float R = uRadius;
  float k = .5 / R;

  // Where this pixel meets the Earth. Written like this, it is exact from one metre and from the Moon.
  float b = dir.z + 2. * k * dot(uCam, dir);
  float c = uCam.z + k * dot(uCam, uCam);
  float disc = b * b - 4. * k * c;
  float t = 2. * c / (-b + sqrt(max(disc, 0.)));
  bool hit = disc > 0. && b < 0.;
  vec3 q = uCam + dir * (hit ? t : 0.);
  vec3 up = vec3(q.xy, q.z + R) / R;

  vec3 around = uTurned > 0. ? uTurn * up : up;
  vec2 m = (uTurned > 0. ? around.xy * R : q.xy) * uMetres;
  vec2 gx = dFdx(m), gy = dFdy(m);
  float dotted = sqrt(max(length(gx) * length(gy), 1e-12));
  vec2 at = lonlat(uPlace * around);
  vec2 ex = dFdx(at), ey = dFdy(at);
  ex.x -= floor(ex.x + .5); ey.x -= floor(ey.x + .5);
  vec2 cloudAt = lonlat(uPlace * (uCloudTurn * up));
  vec2 cx = dFdx(cloudAt), cy = dFdy(cloudAt);
  cx.x -= floor(cx.x + .5); cy.x -= floor(cy.x + .5);

  // ── The sky ──
  float high = c * uMetres;                               // of the camera, in metres
  float nearest = max(0., dot(uCam + vec3(0., 0., R), -dir));
  vec3 closest = uCam + dir * nearest;
  float over = max(0., (closest.z + k * dot(closest, closest)) * uMetres);
  vec3 middle = normalize(closest + vec3(0., 0., R));
  float thick = mix(9000., 42000., smoothstep(1e5, 9e6, uMetres));
  float through = exp(-over / thick) * 9000. / (max(dot(dir, middle), 0.) + .028);
  float lit = smoothstep(-.22, .30, dot(middle, uSun));
  vec3 sky = SPACE;
  vec2 cell = floor((vAt * uSize * .5 + vec2(0., uAhead.z * -900.)) / (uDot * 34.));
  vec2 seed = fract(sin(vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)))) * 43758.5453);
  vec2 star = (vAt * uSize * .5 + vec2(0., uAhead.z * -900.)) / uDot - (cell + .15 + .7 * seed) * 34.;
  float big = fract(seed.x * 91.7);
  sky = mix(sky, vec3(.93, .89, .80), step(.55, fract(seed.y * 57.3)) * smoothstep(1.7 * big + .5, 1.2 * big + .1, length(star)) * (.4 + .6 * big));
  sky = mix(sky, SPACE * 1.9 + vec3(.02, .015, .05), .5 * chalk(smoothstep(.6, -.6, vAt.y - vAt.x * .4), n) * .5);
  sky = mix(sky, BLUE, chalk(1. - exp(-through / 9000.), n) * lit);
  sky = mix(sky, air(dir), chalk(1. - exp(-through / 60000.), n) * lit);
  vec3 col = sky;

  if (hit) {
    // ── The ground: from the painting of the whole Earth to that of the yard of the station ──
    vec3 land = world(uEarth, at, ex, ey).rgb;
    if (around.z > 0.) {
      land = paint(land, uGround[6], 3437500., m, gx, gy, dotted, n);
      land = paint(land, uGround[5], 687500., m, gx, gy, dotted, n);
      land = paint(land, uGround[4], 137500., m, gx, gy, dotted, n);
      land = paint(land, uGround[3], 27500., m, gx, gy, dotted, n);
      land = paint(land, uGround[2], 5500., m, gx, gy, dotted, n);
      land = paint(land, uGround[1], 1100., m, gx, gy, dotted, n);
      land = paint(land, uGround[0], 220., m, gx, gy, dotted, n);
    }
    col = land;
    float slope = max(0., -dot(dir, up));
    float sun = dot(up, uSun);
    float day = chalk(smoothstep(-.10, .34, sun), n);

    // The sun on the water
    float water = smoothstep(.02, .10, land.b - land.r);
    float shine = max(0., dot(reflect(-uSun, up), -dir));
    float glass = smoothstep(1.2e7, 9e7, uMetres);
    float gleam = pow(shine, mix(26., 14., glass)) * water;
    col = mix(col, vec3(1., .93, .78), chalk(gleam * mix(.62, .5, glass), n));

    // ── The clouds, and their shadow ──
    if (uCloudsHere > 0.) {
      vec2 west = vec2(-.0016, .0004) * mix(1., 1.6, glass);
      float cover = world(uClouds, cloudAt, cx, cy).r;
      float shadow = world(uClouds, cloudAt + west, cx, cy).r;
      float close = 1. - smoothstep(4000., 24000., dotted);
      float rag = (puff(m, 900.) - .5) * .5 + (puff(m, 260.) - .5) * .3;
      cover = smoothstep(.05, .95, cover + close * rag * smoothstep(.03, .3, cover));
      col = mix(col, col * vec3(.50, .55, .70), chalk(shadow * .8, n) * uCloudsHere);
      vec3 white = mix(vec3(.975, .955, .905), vec3(.66, .74, .82), chalk(clamp((shadow - cover) * .9 + .34 * (1. - cover), 0., 1.), n));
      col = mix(col, white, chalk(cover, n) * uCloudsHere);
    }

    // ── The air ──
    float far = t * uMetres;
    float fog = haze(far, slope) * mix(1., .62, smoothstep(5e4, 8e5, uMetres));
    col = mix(col, air(dir), mix(fog, chalk(fog, n), .5) * (.15 + .85 * day));

    // Three planes: the light, the shadow, and the edge
    vec3 night = vec3(.078, .092, .185) + col * vec3(.08, .11, .17);
    col = mix(night, col, day);
    col = mix(col, col * vec3(.60, .62, .78), chalk(smoothstep(.62, .12, sun), n) * .55 * smoothstep(1e6, 1e7, uMetres));
    float rim = pow(1. - slope, 3.2);
    col = mix(col, vec3(.80, .92, .96), chalk(rim * .85, n) * glass * smoothstep(-.05, .5, sun));
    // A small window of light, as on a ball of glass
    vec3 h = normalize(uSun - dir);
    float spot = max(0., dot(up, h));
    col = mix(col, vec3(1., .985, .94), clamp(.95 * smoothstep(.9976, .9989, spot) + chalk(.42 * pow(spot, 34.), n), 0., 1.) * glass);
  }

  // ── The mark of where she is ──
  if (uHer.z > 0.) {
    vec2 to = (vAt * uSize * .5 - uHer.xy * uSize * .5) / uDot;
    float d = length(to);
    col = mix(col, vec3(1., .72, .28), (1. - smoothstep(4.2, 5.4, d)) * uHer.z);
    col = mix(col, vec3(1., .93, .78), (1. - smoothstep(.8, 1.8, abs(d - 11.))) * uHer.z * .9);
  }

  // ── The edge of the Moon ──
  if (uMoonIn > 0.) {
    float tall = 5.4;
    vec2 p = vec2(vAt.x * uLens.x / uLens.y, vAt.y) - vec2(.35, -1. - tall + .56 * uMoonIn - .06);
    vec2 s = p / tall;
    float a = atan(s.x, s.y);
    float bumps = (textureLod(uMoon, vec2(a * .9, .31), 5.5).r - .6) * .030 + (textureLod(uMoon, vec2(a * 2.6, .77), 4.5).r - .6) * .008;
    float r = length(s) - bumps;
    float px = 2. / (uSize.y * tall);
    if (r < 1. + px) {
      float z = sqrt(max(0., 1. - r * r));
      vec3 up2 = vec3(s, z);
      vec2 on = vec2(s.x * 1.25 / (.55 + z) + .5, .92 - z * 1.05);
      vec3 ground = textureGrad(uMoon, on, dFdx(on) * .7, dFdy(on) * .7).rgb;
      float side = dot(up2, normalize(vec3(-.80, .34, .50)));
      vec3 dust = mix(vec3(.125, .125, .195), ground, chalk(smoothstep(-.05, .62, side), n));
      dust = mix(dust, vec3(.97, .93, .85), chalk(smoothstep(.13, 0., z) * smoothstep(.0, .5, side + .15), n) * .75);
      col = mix(col, dust, smoothstep(1. + px, 1. - px, r));
    }
  }

  // Paper
  col *= .965 + .07 * n;
  outColor = vec4(mix(SPACE, col, uReady), 1.);
}
`;

/** The models: painted flat, in three planes, with the same grain */
export const MODEL_VERTEX = /* glsl */ `
in vec3 tint;
out vec3 vTint;
out vec3 vNormal;
out vec3 vWhere;
out vec2 vUv;
void main() {
  vTint = tint;
  vNormal = mat3(modelMatrix) * normal;
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.);
  vWhere = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const MODEL_FRAGMENT = /* glsl */ `
${COMMON}
in vec3 vTint;
in vec3 vNormal;
in vec3 vWhere;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uMap;
uniform float uMapped, uInside, uReady;
void main() {
  float n = grain();
  vec3 col = vTint;
  if (uMapped > 0.) col *= texture(uMap, vUv).rgb;
  float sun = dot(normalize(vNormal), uSun);
  float dark = smoothstep(.22, -.12, sun);
  float light = smoothstep(.55, .92, sun);
  col = mix(col, col * vec3(.56, .53, .68), mix(dark, chalk(dark, n), .45) * (1. - uInside));
  col = mix(col, min(vec3(1.), col * 1.10 + vec3(.07, .055, .02)), chalk(light, n) * (1. - uInside));
  vec3 to = vWhere - uCam;
  col = mix(col, air(to), haze(length(to) * uMetres, abs(normalize(to).z)));
  col *= .965 + .07 * n;
  outColor = vec4(mix(SPACE, col, uReady), 1.);
}
`;

/** Trees and clouds: flat pictures that always look at us */
export const SPRITE_VERTEX = /* glsl */ `
in vec3 spot;      // in metres
in vec4 what;      // which picture, how wide in metres, and how much it leans
uniform vec3 uRight, uTop;
uniform float uMetres, uTall, uFlat;   // uFlat: it is the shadow of a cloud, lying on the ground
uniform vec2 uFade;  // from what size, in pixels, they can be seen
out vec2 vUv;
out vec3 vWhere, vSpot;
out float vAlpha;
void main() {
  vSpot = vec3(position.xy * 2., what.y);
  float cell = what.x;
  vec2 corner = position.xy;
  // A tree stands on its foot, and is seen a little from above
  vec3 top = normalize(mix(vec3(0., 0., 1.), uTop, .55));
  vec3 at = spot / uMetres + (uRight * corner.x * what.z + top * (corner.y + .5)) * what.y / uMetres;
  vUv = vec2((mod(cell, 4.) + corner.x + .5) / 4., cell < 4. ? (corner.y + 1.5) / 2. : (corner.y + .5) * .47);
  if (uFlat > 0.) {
    vec2 on = spot.xy + spot.z * vec2(1.46, .36) + corner * vec2(what.z, .62) * what.y * 1.08;
    at = vec3(on, -dot(on, on) / 12742016.) / uMetres;
  }
  vWhere = at;
  gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.);
  float size = what.y / uMetres / max(.001, gl_Position.w) * uTall;
  vAlpha = smoothstep(uFade.x, uFade.y, size) * what.w;
  // The town always stays in the sun
  if (uFlat > 0.) vAlpha *= smoothstep(1500., 3000., length(spot.xy + spot.z * vec2(1.46, .36) - vec2(0., 400.)) - what.y * .5);
}
`;

export const SPRITE_FRAGMENT = /* glsl */ `
${COMMON}
in vec2 vUv;
in vec3 vWhere, vSpot;
in float vAlpha;
out vec4 outColor;
uniform sampler2D uMap;
uniform float uHard, uNearFade, uReady;
uniform float uFlat;
void main() {
  if (uFlat > 0.) {
    // Round and soft, with an edge of its own for each cloud, as it would be from above
    float turn = atan(vSpot.y, vSpot.x), own = vSpot.z;
    float edge = .80 + .09 * sin(turn * 3. + own) + .06 * sin(turn * 5. - own * 1.7) + .04 * sin(turn * 9. + own * .6);
    float dark = (1. - smoothstep(.62, 1.12, length(vSpot.xy) / edge)) * vAlpha;
    if (dark < .004) discard;
    outColor = vec4(.12, .20, .26, dark * (.30 + .06 * grain()) * uReady);
    return;
  }
  vec4 c = texture(uMap, vUv);
  vec3 to = vWhere - uCam;
  float far = length(to);
  float a = c.a * vAlpha * smoothstep(uNearFade * .4, uNearFade, far * uMetres);
  // Trees keep a soft edge, one pixel wide
  if (uHard > .1) a = clamp((a - uHard) / max(fwidth(a), .001) + .5, 0., 1.);
  if (a < .004) discard;
  float n = grain();
  vec3 col = mix(c.rgb, air(to), haze(far * uMetres, abs(normalize(to).z)));
  col *= .965 + .07 * n;
  outColor = vec4(mix(SPACE, col, uReady), a);
}
`;

/** Lamps, lit too early because the sun is still up. From far away nobody can tell. */
export const LAMP_VERTEX = /* glsl */ `
in vec3 spot;
uniform float uMetres, uDot;
void main() {
  gl_Position = projectionMatrix * viewMatrix * vec4(spot / uMetres, 1.);
  gl_PointSize = uDot * clamp(3.4 * 900. / (uMetres * gl_Position.w), 1.7, 3.2);
}
`;
export const LAMP_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uGlow;
out vec4 outColor;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  outColor = vec4(1., .80, .42, (1. - smoothstep(.35, 1., d)) * uGlow);
}
`;
