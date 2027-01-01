/** The same grain and the same air for everything: the ground, the cut-outs and the crow */
const COMMON = /* glsl */ `
precision highp float;
uniform sampler2D uGrain;
uniform float uDot;      // pixels of the screen in one of the drawing
uniform float uTall;     // how much ground fits in the height of the picture
uniform float uTime;
uniform vec3 uTint;      // the hour of the day
uniform float uNight;
const vec3 AIR = vec3(.745, .812, .792);
float grain() { return texture(uGrain, gl_FragCoord.xy / (256. * uDot)).r; }
/** A tone that comes undone in grain, like chalk */
float chalk(float amount, float n) { return mix(amount, smoothstep(n - .14, n + .14, amount * 1.28 - .14), .75) * smoothstep(0., .08, amount); }
vec3 hour(vec3 color) { return mix(color, vec3(dot(color, vec3(.34, .46, .2))) * vec3(.82, .96, 1.24), uNight * .55) * uTint; }
/** From high up there is more air in between, and more of it towards the front */
vec3 far(vec3 color, float distance, float n) {
  float air = smoothstep(110., 420., distance) * .42;
  return mix(color, AIR, mix(air, chalk(air, n), .45));
}
`;

export const GROUND_VERTEX = /* glsl */ `
out vec2 vPlace;
out float vFar;
void main() {
  vPlace = position.xy;
  vec4 seen = viewMatrix * vec4(position, 1.);
  vFar = length(seen.xyz);
  gl_Position = projectionMatrix * seen;
}
`;

export const GROUND_FRAGMENT = /* glsl */ `
${COMMON}
in vec2 vPlace;
in float vFar;
out vec4 outColor;
uniform sampler2D uMap;      // this sheet of the painting
uniform sampler2D uCoast;    // how far inland: .5 is the edge of the water
uniform vec4 uSheet;         // x, y, width and height of the sheet
uniform vec4 uWhole;
void main() {
  float n = grain();
  vec2 soft = texture(uGrain, vPlace / 37.).gb - .5;
  vec2 dots = vec2(n, texture(uGrain, gl_FragCoord.yx / (256. * uDot) + .37).r) - .5;
  // The painting is read a little to one side or the other, and so its edges come undone in dots
  vec2 at = vPlace + dots * clamp(uTall * .014, .22, 1.1) + soft * .7;
  vec3 color = texture(uMap, (at - uSheet.xy) / uSheet.zw).rgb;
  float deep = texture(uCoast, (vPlace + soft * 1.8 - uWhole.xy) / uWhole.zw).r;
  float land = (deep * 255. - 128.) / 4. + soft.y * 1.3 + texture(uGrain, vPlace / 9.).g * .5 - .25;
  float quay = smoothstep(834., 838., vPlace.y);
  float near = 1. - smoothstep(60., 190., uTall);
  if (abs(land) < 9.) {
    float breath = sin(uTime * .55 + vPlace.y * .06 + soft.x * 5.) * .5 + .5;
    vec3 shallow = vec3(.64, .765, .725), sand = vec3(.71, .645, .525), wet = vec3(.47, .425, .385);
    vec3 water = mix(color, shallow, chalk(smoothstep(-6., -.4, land) * .72, n) * (1. - quay * .6));
    // Two lines of foam that come and go
    float reach = -.35 - breath * .75, second = -2.3 - breath * 1.2;
    float foam = smoothstep(.55, .12, abs(land - reach)) + .6 * smoothstep(.42, .05, abs(land - second + soft.x * 1.5)) * smoothstep(.36, .62, texture(uGrain, vPlace / 21. + .3).b);
    water = mix(water, vec3(.965, .945, .885), chalk(clamp(foam, 0., 1.) * (.55 + .4 * near), n) * (1. - quay));
    vec3 beach = mix(wet, mix(color, sand, .35), smoothstep(.1, 1.5, land));
    color = mix(water, mix(beach, color, max(quay, smoothstep(2.2, 4.8, land))), smoothstep(-.06, .06, land));
  }
  if (land < 0.) {   // the light of the morning on the water
    float glitter = texture(uGrain, vPlace / vec2(26., 9.) + vec2(uTime * .006, uTime * .011)).b * texture(uGrain, vPlace / vec2(15., 7.) - vec2(uTime * .009, 0.)).g;
    color = mix(color, vec3(.93, .895, .78), smoothstep(.40, .60, glitter) * .34 * (.55 + .9 * n));
  }
  // The shadows of the clouds go over everything
  float cloud = texture(uGrain, vPlace / 420. + vec2(uTime * .0012, 0.)).b;
  color *= 1. - .2 * chalk(smoothstep(.56, .72, cloud), n);
  color *= .93 + n * .14;
  outColor = vec4(hour(far(color, vFar, n)), 1.);
}
`;

export const CUT_VERTEX = /* glsl */ `
in vec2 spot;      // where it is in its sheet
in float sheet;
in vec4 look;      // how solid, how light, how much it sways, and when
out vec2 vSpot;
out float vFar;
flat out float vSheet;
out vec2 vLook;
uniform float uTime;
uniform float uLit;    // how many of the lamps are on, from 0 to 1; -1 for what is not a lamp
uniform float uNear;   // what is nearer than this to the eye dissolves; 0, nothing
void main() {
  vSpot = spot;
  vSheet = sheet;
  vec4 at = modelMatrix * vec4(position, 1.);
  at.xy += look.z * vec2(sin(uTime * .8 + look.w), cos(uTime * .63 + look.w * 1.7));
  vec4 seen = viewMatrix * at;
  vFar = length(seen.xyz);
  float solid = look.x;
  if (look.z < 0.) solid *= .45 + .55 * sin(uTime * .7 + look.w);     // a stroke on the water: it comes and goes
  if (uLit >= 0.) solid *= smoothstep(look.w, look.w + .06, uLit);
  if (uNear > 0.) solid *= smoothstep(uNear * .35, uNear, -seen.z);
  vLook = vec2(solid, look.y);
  gl_Position = projectionMatrix * seen;
}
`;

export const CUT_FRAGMENT = /* glsl */ `
${COMMON}
in vec2 vSpot;
in float vFar;
flat in float vSheet;
in vec2 vLook;
out vec4 outColor;
uniform sampler2D uCuts[4];
uniform float uLit;
uniform float uHour;     // how much the hour changes it: 0 for a lamp
uniform float uSolid;
uniform float uAir;      // 0 for what is next to the eye
uniform float uFlat;     // 1 for a shadow, all of one tone; 2 for its shape alone, in white
void main() {
  vec2 dx = dFdx(vSpot), dy = dFdy(vSpot);
  vec4 cut = vSheet < .5 ? textureGrad(uCuts[0], vSpot, dx, dy) : vSheet < 1.5 ? textureGrad(uCuts[1], vSpot, dx, dy) : vSheet < 2.5 ? textureGrad(uCuts[2], vSpot, dx, dy) : textureGrad(uCuts[3], vSpot, dx, dy);
  float n = grain();
  float solid = cut.a * vLook.x * uSolid;
  if (uFlat > .5) { if (cut.a < .5) discard; outColor = uFlat > 1.5 ? vec4(1.) : vec4(vec3(.12, .14, .19) * uSolid, uSolid) * (.75 + n * .5); return; }
  if (solid < .004) discard;
  vec3 color = mix(vec3(.13, .15, .2), cut.rgb, vLook.y) * (.95 + n * .1);
  color = mix(color, far(color, vFar, n), uAir * step(.01, vLook.y));
  if (uLit >= 0.) solid = min(1., solid * (.55 + n * .9));
  color = mix(color, hour(color), uHour);
  outColor = vec4(color * solid, solid);
}
`;

export const ROAD_VERTEX = /* glsl */ `
in vec3 way;       // from one side to the other (-1 to 1), how far along, and what it is
out vec3 vWay;
out vec2 vPlace;
out float vFar;
void main() {
  vWay = way;
  vPlace = position.xy;
  vec4 seen = viewMatrix * vec4(position, 1.);
  vFar = length(seen.xyz);
  gl_Position = projectionMatrix * seen;
}
`;

export const ROAD_FRAGMENT = /* glsl */ `
${COMMON}
in vec3 vWay;
in vec2 vPlace;
in float vFar;
out vec4 outColor;
void main() {
  float n = grain(), side = abs(vWay.x);
  vec2 soft = texture(uGrain, vPlace / 13.).gb;
  float thin = fwidth(vWay.x);
  vec3 color;
  if (vWay.z < .5) {          // the highway, as black as he is
    color = mix(vec3(.142, .128, .172), vec3(.275, .255, .315), chalk(soft.x * .5 + .22 * smoothstep(.2, .5, abs(side - .5)), n));
    float worn = smoothstep(.25, .5, soft.y);
    float line = smoothstep(.07 + thin, .05, side) * step(.42, fract(vWay.y / 6.4));
    color = mix(color, vec3(.91, .74, .38), line * (.55 + .4 * worn));
    color = mix(color, vec3(.86, .82, .74), smoothstep(.055 + thin, .03, abs(side - .87)) * (.45 + .4 * worn));
    if (side > .99 - soft.x * .05) discard;
  } else {                    // sleepers and rails
    float wood = smoothstep(.26, .2, abs(fract(vWay.y / 1.5) - .5)) * step(side, .92 - soft.x * .1);
    float steel = smoothstep(.055 + thin, .04, abs(side - .56));
    if (wood + steel < .4) discard;
    color = mix(mix(vec3(.23, .17, .19), vec3(.42, .32, .29), soft.y), vec3(.80, .81, .79) * (.7 + .3 * n), steel);
  }
  outColor = vec4(hour(far(color * (.94 + n * .12), vFar, n)), 1.);
}
`;

/** His shadow: soft when he is high, sharp when he comes down. Its edges come undone in dots, as everything here. */
export const SHADE_VERTEX = /* glsl */ `
out vec2 vSpot;
void main() {
  vSpot = position.xy / 1.3 + .5;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.);
}
`;
export const SHADE_FRAGMENT = /* glsl */ `
${COMMON}
in vec2 vSpot;
out vec4 outColor;
uniform sampler2D uShape;   // the crow from above, in white
uniform float uSoft;        // how far its edges reach, in parts of the drawing
uniform float uSolid;
void main() {
  float n = grain();
  float turn = n * 6.283, sum = 0., whole = 0.;
  for (int i = 0; i < 20; i++) {
    float far = sqrt((float(i) + .5) / 20.), at = float(i) * 2.39996 + turn;
    float heavy = 1.2 - far;
    sum += texture(uShape, vSpot + vec2(cos(at), sin(at)) * far * uSoft).r * heavy;
    whole += heavy;
  }
  float solid = smoothstep(.04, .9, sum / whole + (n - .5) * .12) * uSolid;
  if (solid < .004) discard;
  outColor = vec4(vec3(.075, .09, .17) * solid, solid);
}
`;

/** The whole picture, behind everything: blue above, and the sea below */
export const SKY_VERTEX = /* glsl */ `
out vec2 vAt;
void main() { vAt = position.xy; gl_Position = vec4(position.xy, 1., 1.); }
`;
export const SKY_FRAGMENT = /* glsl */ `
${COMMON}
in vec2 vAt;
out vec4 outColor;
uniform vec3 uRight, uUp, uAhead, uEye;
uniform vec2 uWide;       // half of the picture, one unit away
uniform vec3 uHours;      // dawn, dusk and night
void main() {
  float uDawn = uHours.x;
  float n = grain();
  vec3 way = normalize(uAhead + uRight * vAt.x * uWide.x + uUp * vAt.y * uWide.y);
  float high = way.z + (n - .5) * .03;
  vec3 color = mix(vec3(.79, .875, .865), vec3(.45, .67, .765), smoothstep(0., .2, high));
  color = mix(color, vec3(.215, .475, .645), smoothstep(.14, .62, high));
  color = mix(color, vec3(.965, .80, .60), uDawn * smoothstep(.3, -.02, high));
  // Blue, and blue again: what is left of the sun is only a line
  vec3 dusk = mix(vec3(.93, .56, .40), vec3(.47, .44, .62), smoothstep(-.02, .13, high));
  dusk = mix(dusk, vec3(.155, .27, .52), smoothstep(.09, .34, high));
  color = mix(color, mix(dusk, vec3(.085, .165, .385), smoothstep(.3, .7, high)), uHours.y);
  color = mix(color, mix(vec3(.25, .37, .60), vec3(.085, .15, .345), smoothstep(-.02, .42, high)), uHours.z);
  float late = max(uHours.z, uHours.y * smoothstep(.2, .5, high) * .7);
  if (late > 0. && way.z > 0.) {
    vec2 place = vec2(atan(way.x, way.y), way.z) * 34., room = floor(place);
    vec3 luck = fract(sin(vec3(dot(room, vec2(127.1, 311.7)), dot(room, vec2(269.5, 183.3)), dot(room, vec2(419.2, 371.9)))) * 43758.5);
    float gap = length(place - room - .2 - luck.xy * .6), size = .022 + .05 * luck.z * luck.z * luck.z;
    color += vec3(.95, .93, .80) * smoothstep(size + fwidth(place.y), size * .4, gap) * step(.42, luck.z) * (.75 + .25 * sin(uTime * (1. + luck.x) + luck.y * 6.)) * late * smoothstep(.02, .14, way.z);
    vec3 moon = normalize(vec3(-.34, .9, .235));
    float gone = length(way - moon);
    color = mix(color, vec3(.42, .52, .72), uHours.z * chalk(smoothstep(.3, .03, gone) * .5, n));
    float seas = smoothstep(.5, .66, texture(uGrain, (way.xz - moon.xz) * 3.2 + .2).b);
    color = mix(color, mix(vec3(.97, .95, .86), vec3(.80, .80, .78), seas) * (.95 + .08 * n), uHours.z * smoothstep(.0385, .0365, gone));
  }
  if (way.z < 0.) {
    float away = -uEye.z / way.z;
    vec2 place = uEye.xy + way.xy * away;
    float near = exp(-away / 900.);
    vec3 sea = mix(vec3(.61, .77, .79), vec3(.225, .435, .535), chalk(near, n));
    float tide = texture(uGrain, place / vec2(620., 210.)).b;
    sea = mix(sea, vec3(.155, .345, .455), chalk(smoothstep(.45, .8, tide) * near * .8, n));
    float glitter = texture(uGrain, place / vec2(150., 36.) + uTime * .004).b * texture(uGrain, place / vec2(70., 23.) - uTime * .006).g;
    sea = mix(sea, vec3(.95, .93, .84), smoothstep(.34, .52, glitter) * (.3 + .5 * n) * near);
    sea = mix(sea, vec3(.965, .80, .60), uDawn * .3);
    sea = mix(sea, sea * vec3(.50, .50, .78) + vec3(.16, .07, .05) * (1. - near), uHours.y);
    sea = mix(sea, sea * vec3(.27, .36, .62) + vec3(.02, .03, .06), uHours.z);
    color = mix(color, sea, smoothstep(0., -.012, way.z));
  }
  outColor = vec4(color * (.95 + n * .1), 1.);
}
`;

export const ICE_FRAGMENT = /* glsl */ `
${COMMON}
in vec2 vPlace;
in float vFar;
out vec4 outColor;
uniform sampler2D uMap;
void main() {
  float n = grain();
  vec2 dots = vec2(n, texture(uGrain, gl_FragCoord.yx / (256. * uDot) + .37).r) - .5;
  vec2 at = vPlace + dots * clamp(uTall * .01, .1, .8);
  // From high up the same drawing is laid larger: if not, it would be seen to repeat
  vec3 color = mix(texture(uMap, at / 190. + vec2(.42, .12)).rgb, texture(uMap, at / 430. + vec2(.5, .24)).rgb, smoothstep(45., 95., uTall));
  float fine = texture(uGrain, vPlace / 7.).g;
  color = mix(color, vec3(.93, .95, .93), chalk(smoothstep(.55, .8, fine) * .35, n));
  color = mix(color, vec3(.49, .64, .72), chalk(smoothstep(.55, .85, texture(uGrain, vPlace / 60.).b) * .5, n));
  color *= .94 + n * .12;
  outColor = vec4(far(color, vFar, n), 1.);
}
`;

/** One scene gives way to the next, grain by grain */
export const FADE_FRAGMENT = /* glsl */ `
${COMMON}
in vec2 vAt;
out vec4 outColor;
uniform sampler2D uBefore, uAfter;
uniform float uGone;
void main() {
  float n = grain();
  float soft = texture(uGrain, gl_FragCoord.xy / (900. * uDot)).b;
  float gone = smoothstep(.35, .65, uGone * 2. - .5 + (n - .5) * .3 + (soft - .5) * .5);
  vec2 at = vAt * .5 + .5;
  outColor = vec4(mix(texture(uBefore, at).rgb, texture(uAfter, at).rgb, gone), 1.);
}
`;
