// Was die Figur lebendig macht: nachlaufende Arme und Kopf, Atmung, feines Schwanken, Blinzeln, Kontaktschatten.
import { T } from './trainer.js';

const wave = (t, a, b, c) => Math.sin(t * a) * .5 + Math.sin(t * b + 1.7) * .3 + Math.sin(t * c + 4.1) * .2; // ruhiges Rauschen, -1 bis 1
const ARMS = ['hl', 'hr', 'el', 'er', 'pl', 'pr', 'dl', 'dr', 'cl', 'cr', 'Ql', 'Qr', 'Tl', 'Tr'];

// Pose zur Zeit t: Hüfte und Füße führen, Rumpf, Arme und Kopf folgen einen Moment später
export function living(clip, len, t, clock, life) {
  const p = clip(t); if (!life) return p;
  const k = Math.min(1, len / 2.6), arms = clip(t - .045 * k), body = clip(t - .06 * k), head = clip(t - .11 * k), o = { ...p, sp: [...body.sp], head: [...head.head], hip: [...p.hip] };
  for (const n of ARMS) o[n] = arms[n];
  const up = p.hip[1] > .7 ? 1 : p.hip[1] > .3 ? .35 : 0, breath = Math.sin(clock * 1.9);
  o.hip[0] += wave(clock, .9, 1.7, 2.9) * .006 * up * life; o.hip[1] += breath * .0012 * up * life; o.hip[2] += wave(clock + 9, .8, 1.5, 3.1) * .005 * up * life;
  o.sp[0] -= breath * .7 * life; o.sp[1] += wave(clock + 3, .7, 1.3, 2.3) * .9 * up * life;
  const h = up || .3; o.head[0] += wave(clock + 5, .6, 1.1, 2.1) * 1.6 * h * life; o.head[1] += wave(clock + 7, .45, .9, 1.9) * 3.2 * h * life; o.head[2] += wave(clock + 11, .5, 1.2, 1.7) * 1.1 * h * life;
  return o;
}
export const breathOf = clock => .5 + .5 * Math.sin(clock * 1.9 - .4);
// Lidschluss 0 bis 1, unregelmäßig alle drei bis fünf Sekunden
export function blinkOf(clock) { const n = Math.floor(clock / 3.7), at = 1.2 + 1.9 * Math.abs(Math.sin(n * 12.9898)), d = Math.abs(clock - n * 3.7 - at); return Math.max(0, 1 - d / .085); }

// Weiche dunkle Flecken dort, wo der Körper den Boden berührt
export function contacts() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.45, 'rgba(0,0,0,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  const map = new T.CanvasTexture(c), g = new T.Group(), spots = [['foot_l', .30, .40, .055, .084], ['foot_r', .30, .40, .055, .084], ['hand_l', .26, .30, .05, .06], ['hand_r', .26, .30, .05, .06], ['pelvis', .56, .56, 0, .14], ['spine_03', .60, .56, 0, .14], ['calf_l', .24, .30, 0, .07], ['calf_r', .24, .30, 0, .07]].map(([b, w, l, dz, lift]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, l), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, color: '#000000' })); m.rotation.x = -Math.PI / 2; m.position.y = .0095; m.renderOrder = 1; g.add(m); return { m, b, dz, lift }; });
  g.userData.tick = rig => { for (const s of spots) { const p = rig.wp[s.b], h = Math.max(0, p.y - s.lift); s.m.position.x = p.x; s.m.position.z = p.z + s.dz; s.m.material.opacity = .62 * Math.max(0, 1 - h / .32) ** 2; s.m.visible = s.m.material.opacity > .01; } };
  return g;
}

// Stoff, Schuhe und Lider im Schattierer. rest = Punkt in der Ruhehaltung, damit Falten und Streifen am Körper haften
export const LOOK = {
  noise: `
float hash3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
vec3 bumped(vec3 n, vec3 pos, float h) { vec3 dx = dFdx(pos), dy = dFdy(pos), r1 = cross(dy, n), r2 = cross(n, dx); float d = dot(dx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); g *= min(1., 1.1 * abs(d) / max(length(g), 1e-20)); vec3 r = abs(d) * n - g; float q = dot(r, r); return q > 1e-24 ? r * inversesqrt(q) : n; }`,
  head: 'uniform sampler2D uMask; uniform vec3 uTone, uHair, uBrow, uIris, uLid, uTopC, uLegC, uTrim, uNeck; uniform float uOn, uBlink, uBeard, uScalp, uTop, uLegs; varying vec2 vHeat; varying vec3 vRest; varying vec3 vRestN;',
  heat: 'float cov = smoothstep(.3, .62, vHeat.x); float hh = smoothstep(.2, 1., vHeat.y); vec3 warm = mix(vec3(.95, .30, .12), vec3(1., .055, .012), hh); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.17, .175, .19), warm, cov), uOn);',
  color: {
    // Haut: Farbton, Brauen, Bart und Haaransatz aus der Maske. Verdecktes wird ausgelassen, Leggings und lange Ärmel liegen direkt auf der Haut
    skin: `fabric = 0.; { float arm = step(.5, vCover.y), collar = dot(vRest - uNeck, vec3(0., .853, .522)); bool under = arm > .5 ? uTop > .5 && vCover.x < .40 : vRest.y > .965 && vRest.y < 1.5 && collar < -.02;
if (uTop < .5) under = under && vCover.w < -.012; if (under || (uLegs != 1. && vRest.y < .985 && arm < .5 && vCover.z < .50)) discard;
vec3 mk = texture2D(uMask, vMapUv).rgb; diffuseColor.rgb *= uTone; diffuseColor.rgb = mix(diffuseColor.rgb, uHair * .6, clamp(mk.b * uScalp, 0., 1.)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(uHair * .7, diffuseColor.rgb * .5, .35), clamp(mk.g * uBeard, 0., 1.)); diffuseColor.rgb = mix(diffuseColor.rgb, uBrow, clamp(mk.r * 1.45, 0., .92));
if (arm > .5 && uTop > 1.5) { fabric = 1. - smoothstep(1.90, 1.905, vCover.x); diffuseColor.rgb = mix(diffuseColor.rgb, uTopC * (1. - .3 * smoothstep(1.86, 1.865, vCover.x) * step(vCover.x, 1.872)), fabric); }
if (arm < .5 && uLegs > .5 && vRest.y < .985) { float leg = 1. - smoothstep(1.87, 1.875, vCover.z); fabric = leg; diffuseColor.rgb = mix(diffuseColor.rgb, uLegC, leg); } }`,
    shirt: 'int leg = vRest.x > 0. ? 0 : 1; if (vRest.z > -.02 && vRest.y < 1.08 && dot(vWp - uHip[leg], uAnt[leg]) < -.02) discard; float hem = .950 + .010 * smoothstep(.10, -.10, vRest.z); if (vRest.y < hem || (uTop < .5 && vCover.w > 0.)) discard; diffuseColor.rgb *= 1. - .22 * (1. - smoothstep(.0008, .0016, abs(vRest.y - hem - .009))); if (uTop < .5) diffuseColor.rgb *= 1. - .3 * smoothstep(-.009, -.0075, vCover.w);',
    shorts: 'if (vRest.y > .968) discard; float line = (1. - smoothstep(.010, .012, abs(vRest.z - .012 - (.9 - vRest.y) * .06))) * smoothstep(.1, .3, vRestN.x * sign(vRest.x)); diffuseColor.rgb = mix(diffuseColor.rgb, uTrim, line);',
    shoe: 'float sd = smoothstep(.45, .6, abs(vRestN.x)), st = smoothstep(.42, .5, abs(fract((vRest.z + vRest.y * .75) * 27.) - .5) * 2.); float zone = smoothstep(.05, .056, vRest.z) * (1. - smoothstep(.118, .124, vRest.z)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .85, .82), sd * st * zone); float lace = smoothstep(.62, .75, vRestN.y) * smoothstep(.072, .078, vRest.z) * (1. - smoothstep(.142, .148, vRest.z)) * step(.5, fract(vRest.z * 62.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .85, .82), lace);',
    eye: 'float ir = length(vMapUv - .5); float ring = 1. - smoothstep(.215, .235, ir); float lum = dot(diffuseColor.rgb, vec3(.33)); diffuseColor.rgb = mix(diffuseColor.rgb, uIris * clamp(lum * 9., 0., 2.6), ring * smoothstep(.09, .105, ir)); float lid = smoothstep(-.0008, .0008, vRest.y - mix(uLid.x, uLid.y, uBlink)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.60, .36, .25) * uTone, lid);'
  }
};
// Falten: große ruhige Wellen schräg über den Rumpf, dazu feine Knitter
export const folds = k => `{ vec3 q = vRest; q.xy += .05 * noise3(vRest * 7.); float h = noise3(vec3(q.x * 9. + q.y * 7., q.y * 15. - q.x * 5., q.z * 9.)) * .0075 + noise3(q * vec3(34., 46., 34.)) * .0016; normal = bumped(normal, -vViewPosition, h * ${k} * fabric); }`;
