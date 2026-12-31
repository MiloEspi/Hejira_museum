/** The same grain and the same air for everything: the ground, the cut-outs and the crow */
const COMMON = /* glsl */ `
precision highp float;
uniform sampler2D uGrain;
uniform float uDot;      // pixels of the screen in one of the drawing
uniform float uTall;     // how much ground fits in the height of the picture
uniform float uTime;
const vec3 AIR = vec3(.745, .812, .792);
float grain() { return texture(uGrain, gl_FragCoord.xy / (256. * uDot)).r; }
/** A tone that comes undone in grain, like chalk */
float chalk(float amount, float n) { return mix(amount, smoothstep(n - .14, n + .14, amount * 1.28 - .14), .75) * smoothstep(0., .08, amount); }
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
  outColor = vec4(far(color, vFar, n), 1.);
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
uniform sampler2D uCuts[3];
uniform float uSolid;
uniform float uAir;      // 0 for what is next to the eye
uniform float uFlat;     // 1 for a shadow, all of one tone
void main() {
  vec2 dx = dFdx(vSpot), dy = dFdy(vSpot);
  vec4 cut = vSheet < .5 ? textureGrad(uCuts[0], vSpot, dx, dy) : vSheet < 1.5 ? textureGrad(uCuts[1], vSpot, dx, dy) : textureGrad(uCuts[2], vSpot, dx, dy);
  float n = grain();
  float solid = cut.a * vLook.x * uSolid;
  if (uFlat > .5) { if (cut.a < .5) discard; outColor = vec4(vec3(.12, .14, .19) * uSolid, uSolid) * (.75 + n * .5); return; }
  if (solid < .004) discard;
  vec3 color = mix(vec3(.13, .15, .2), cut.rgb, vLook.y) * (.95 + n * .1);
  color = mix(color, far(color, vFar, n), uAir * step(.01, vLook.y));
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
  outColor = vec4(far(color * (.94 + n * .12), vFar, n), 1.);
}
`;
