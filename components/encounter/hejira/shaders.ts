/** Everything is measured on the sheet where it was painted: 1600 x 1000, from the top left corner. scripts/ilustracion/hejira.py paints it. */
const HEAD = `#version 300 es
precision highp float;
uniform sampler2D uNoise;
uniform float uTime;
float tone(vec2 p) { return texture(uNoise, p).r; }
float grain(vec2 p) { return texelFetch(uNoise, ivec2(mod(floor(p / 1.5), 256.0)), 0).g; }
float cloud(vec2 p) {
  p /= 15000.0;
  float n = 0.5 * tone(p) + 0.25 * tone(p * 2.03 + 0.31) + 0.15 * tone(p * 4.1 + 0.17) + 0.1 * tone(p * 8.3);
  return clamp((n - 0.5) * 2.3 + 0.5, 0.0, 1.0);
}
/** Snow that has stuck: how much of it there is at this point, and its colour. It comes and goes grain by grain. */
vec4 cover(vec2 p, float much, float first) {
  float v = cloud(p) * 0.72 + first + (grain(p) - 0.5) * 0.16 - mix(1.3, -0.55, much);
  vec3 c = mix(vec3(0.66, 0.73, 0.79), vec3(0.95, 0.95, 0.935), smoothstep(0.0, 0.3, v + (grain(p + 77.0) - 0.5) * 0.24));
  return vec4(c, smoothstep(0.0, 0.03, v));
}
`;

/** Places a rectangle on the sheet, turned around a point */
export const PLACE = `#version 300 es
uniform vec4 uRect;
uniform vec3 uTurn;
out vec2 vAt;
out vec2 vIn;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 p = uRect.xy + q * uRect.zw - uTurn.xy;
  p = uTurn.xy + mat2(cos(uTurn.z), sin(uTurn.z), -sin(uTurn.z), cos(uTurn.z)) * p;
  vAt = p; vIn = q;
  gl_Position = vec4(p.x / 800.0 - 1.0, 1.0 - p.y / 500.0, 0.0, 1.0);
}`;

/** One painted layer, or a piece of it */
export const LAYER = `${HEAD}
uniform sampler2D uArt;
uniform vec4 uCut;
uniform vec4 uLook;
uniform vec2 uGrain;
uniform vec3 uSway;
uniform float uZoom;
in vec2 vAt; in vec2 vIn; out vec4 color;
void main() {
  vec2 q = vIn;
  // It hangs from above and sways, or it is held by its left side and waves
  if (uSway.y < 0.0) q.y += uSway.x * sin(vAt.x * -uSway.y - uSway.z) * smoothstep(0.0, 0.45, uCut.z < 0.0 ? 1.0 - q.x : q.x);
  else q.x += uSway.x * sin(vAt.y * uSway.y + uSway.z) * smoothstep(0.0, 0.5, q.y);
  vec4 c;
  if (uZoom >= 0.0 && vAt.y > 409.0) {
    // The road comes towards us: the same picture, always growing from where the road ends
    vec2 end = vec2(830.0, 408.0);
    float a = fract(uZoom), b = fract(uZoom + 0.5);
    vec2 pa = end + (vAt - end) / exp2(a * 0.9), pb = end + (vAt - end) / exp2(b * 0.9);
    c = mix(texture(uArt, pa / vec2(1600.0, 1000.0)), texture(uArt, pb / vec2(1600.0, 1000.0)), smoothstep(0.2, 0.8, abs(a * 2.0 - 1.0)));
  } else c = texture(uArt, uCut.xy + q * uCut.zw);
  if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) c = vec4(0.0);
  // uGrain: between which grains it is seen. The two halves of a change always add up to one.
  float g = uLook.w < 0.0 ? cloud(vAt * 5.0) * 0.6 + grain(vAt) * 0.4 : grain(vAt);
  c *= step(uGrain.x, g) * step(g, uGrain.y) * abs(uLook.w);
  color = vec4(c.rgb * uLook.rgb, c.a);
}`;

/** The snow that falls outside, or that comes at the windscreen */
export const SNOW = `${HEAD}
uniform vec4 uFall;
in vec2 vAt; out vec4 color;
vec4 dice(vec2 cell) { return texelFetch(uNoise, ivec2(mod(cell, 256.0)), 0); }
void main() {
  float a = 0.0;
  for (int i = 0; i < 5; i++) {
    float n = float(i), size = 58.0 + 30.0 * n;
    vec2 p;
    if (uFall.w > 0.5) {
      vec2 d = vAt - vec2(830.0, 400.0); float r = length(d) + 1.0, round = 40.0 - n * 5.0;
      p = vec2((atan(d.y, d.x) / 6.2832 + 0.5) * round, log(r) * round / 6.2832 - uFall.x * (1.0 + n * 0.22) + n * 7.3);
      size = r * 6.2832 / round;
    } else p = (vAt + vec2(uFall.y * (0.6 + n * 0.25), -uFall.x * (0.5 + n * 0.3)) + vec2(sin(uFall.x * 0.011 + n * 2.0 + vAt.y * 0.006) * 14.0, 0.0)) / size + n * 13.7;
    vec2 cell = floor(p); if (uFall.w > 0.5) cell.x = mod(cell.x, 40.0 - n * 5.0);
    vec4 h = dice(cell + n * 31.0);
    if (h.a > uFall.z) continue;
    vec2 q = fract(p) - 0.5 - (h.rg - 0.5) * 0.62;
    float angle = atan(q.y, q.x), radius = (0.035 + 0.06 * h.b) * (1.0 + 0.22 * sin(angle * 3.0 + h.r * 40.0) + 0.12 * sin(angle * 5.0 + h.g * 30.0));
    if (uFall.w > 0.5) { q.y *= 0.42; radius *= smoothstep(40.0, 420.0, size * 6.0); }
    a = max(a, smoothstep(radius, radius - 1.6 / size, length(q)) * (0.72 + 0.28 * h.b));
  }
  color = vec4(vec3(0.985, 0.98, 0.965), 1.0) * a;
}`;

/** Music from far away: five lines of snow that come out of the dance hall, and the notes between them */
export const MUSIC = `${HEAD}
uniform vec4 uFall;
in vec2 vAt; out vec4 color;
vec4 dice(vec2 cell) { return texelFetch(uNoise, ivec2(mod(cell, 256.0)), 0); }
void main() {
  // p: how near it has come. It leaves from the door of the hall and goes up to the left, over the trees.
  float p = (930.0 - vAt.x) / 560.0, a = 0.0;
  if (p > 0.0 && p < 1.1) {
    float wide = 5.0 + 36.0 * p;
    float middle = 500.0 - 235.0 * smoothstep(0.0, 0.9, p) + (16.0 + 34.0 * p) * sin(p * 7.0 - uTime * 0.7);
    float along = log(p + 0.16) * 9.0 - uTime * 0.85;
    float line = (vAt.y - middle) / wide + 2.0;
    for (int i = 0; i < 5; i++) {
      float d = abs(line - float(i)) * wide;
      float speck = grain(vAt + vec2(uTime * 60.0, 0.0));
      a = max(a, smoothstep(2.3 + 2.6 * p, 0.9, d) * step(0.2, speck) * 0.95);
    }
    float cell = floor(along), at = fract(along) - 0.5;
    vec4 h = dice(vec2(cell, 7.0));
    if (h.r > 0.3) {
      float step_ = (p + 0.16) * 560.0 / 9.0;
      vec2 q = vec2(-at * step_, (line - floor(h.g * 8.0) * 0.5) * wide);
      float size = wide * 0.46;
      vec2 e = mat2(0.94, 0.34, -0.34, 0.94) * q;
      a = max(a, smoothstep(1.05, 0.9, length(e / vec2(size * 1.3, size * 0.9))));
      float stem = q.x - size * 1.15;
      if (q.y < 0.0 && q.y > -wide * 2.7) a = max(a, smoothstep(0.1, 0.05, abs(stem) / wide));
      if (h.b > 0.5 && stem > 0.0 && stem < wide * 0.8) a = max(a, smoothstep(0.2, 0.1, abs(q.y + wide * 2.5 - stem * 0.9) / wide));
    }
    a *= smoothstep(0.02, 0.12, p) * smoothstep(1.06, 0.8, p) * step(p, uFall.z * 1.4);
  }
  color = vec4(vec3(1.0, 0.975, 0.93), 1.0) * a * uFall.z;
}`;

/** The pane: what is outside, blurred where it is misted over, the people it reflects, and the snow on it */
export const GLASS = `${HEAD}
uniform sampler2D uOutside, uHer, uHim, uWritten;
uniform vec4 uHerAt, uHimAt;
uniform vec4 uMirror;
uniform vec4 uPane;
uniform vec4 uWipe;
uniform vec4 uAxis;
uniform vec4 uMisted;
in vec2 vAt; out vec4 color;
vec4 seen(sampler2D art, vec4 at) {
  vec2 q = (vAt - at.xy) / at.zw;
  return q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0 ? vec4(0.0) : texture(art, q);
}
void main() {
  vec2 q = vec2(vAt.x / 1600.0, 1.0 - vAt.y / 1000.0);
  vec2 side = (vAt - uMisted.xy) / uMisted.zw;
  bool inside = side.x > 0.0 && side.y > 0.0 && side.x < 1.0 && side.y < 1.0;
  float mist = uPane.y;
  if (inside) mist = max(mist, uPane.z * (1.0 - texture(uWritten, side).r));
  float speck = grain(vAt);
  mist *= 0.82 + 0.3 * cloud(vAt * 1.7);
  vec3 c = textureLod(uOutside, q, mist * 5.2).rgb;
  c = mix(c, vec3(0.80, 0.83, 0.85), clamp(mist * 0.55 + (speck - 0.5) * 0.25 * mist, 0.0, 1.0));
  // A window only reflects where it is dark outside
  float dark = 1.0 - dot(c, vec3(0.3, 0.59, 0.11));
  float back = clamp(uMirror.z + dark * uMirror.w, 0.0, 1.0);
  vec4 him = seen(uHim, uHimAt), her = seen(uHer, uHerAt);
  c = mix(c, him.rgb / max(him.a, 0.001), him.a * back * uMirror.y * step(speck, 0.35 + uMirror.y));
  c = mix(c, her.rgb / max(her.a, 0.001), her.a * back * uMirror.x);
  // What has stuck to the glass. The wipers take it away, and it comes back.
  float much = uPane.x;
  if (uWipe.w > 0.0) for (int i = 0; i < 2; i++) {
    vec2 d = (vAt - vec2(i == 0 ? uAxis.x : uAxis.y, uAxis.z)) / uAxis.w; if (i == 1) d.x = -d.x;
    float r = length(d), at = atan(-d.y, d.x) / uWipe.z;
    if (r > 100.0 && r < 476.0 && at > 0.0 && at < 1.0) {
      float u = acos(1.0 - 2.0 * at) / 6.2832, turns = uWipe.x;
      float since = turns < u ? 9.0 : min(fract(turns - u), turns < 1.0 - u ? 9.0 : fract(turns - 1.0 + u)) + max(0.0, uWipe.y);
      much = min(much, 0.10 + since * 0.13 + smoothstep(462.0, 476.0, r) * 0.3);
    }
  }
  float low = 0.34 * smoothstep(250.0, 760.0, vAt.y) + 0.12 * smoothstep(500.0, 800.0, abs(vAt.x - 800.0));
  vec4 snow = cover(vAt, much, low);
  c = mix(c, snow.rgb, snow.a);
  color = vec4(c, 1.0);
}`;

/** The snow that covers everything while the window becomes another one, and the steam of the cup */
export const VEIL = `${HEAD}
uniform vec4 uVeil;
in vec2 vAt; out vec4 color;
void main() {
  float far = length((vAt - vec2(800.0, 420.0)) / vec2(980.0, 760.0));
  vec4 snow = uVeil.x <= 0.0 ? vec4(0.0) : cover(vAt + vec2(0.0, -uTime * 9.0), uVeil.x, uVeil.y * (0.5 - far) * 0.62);
  vec2 q = vAt - vec2(1052.0, 846.0); float up = -q.y / 250.0;
  float steam = 0.0;
  if (uVeil.z > 0.0 && up > 0.0 && up < 1.0) {
    float bend = (cloud(vec2(300.0, vAt.y * 2.2 + uTime * 95.0)) - 0.5) * 120.0 * up;
    float wide = 20.0 + 38.0 * up;
    steam = exp(-pow((q.x - bend) / wide, 2.0)) * smoothstep(0.0, 0.12, up) * (1.0 - up) * smoothstep(0.3, 0.75, cloud(vec2(q.x * 5.0 - bend * 3.0, vAt.y * 2.6 + uTime * 130.0)));
    steam = clamp(steam * 1.5 - grain(vAt) * 0.35, 0.0, 0.62) * uVeil.z;
  }
  color = mix(vec4(vec3(0.97, 0.965, 0.95) * steam, steam), vec4(snow.rgb, 1.0), snow.a);
}`;
