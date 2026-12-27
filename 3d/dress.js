// Aussehen des Trainers: Figur, Körperbau, Haut, Haare, Bart, Augen und Kleidung. LOOKS listet alles auf, was sich wählen lässt.
// Farben sind normale Bildschirmfarben, Maße in Metern in der Ruhehaltung (vorn = +z).
import { T } from './trainer.js';
import { LOOK, folds } from './life.js';

export const DEFAULT = { sex: 'm', form: 'sport', skin: 1, hair: 'kurz', hairc: 1, beard: 'schatten', eyes: 0, top: 'shirt', topc: 0, legs: 'kurz', legc: 0, shoe: 0 };
export const SKINS = ['#e3b698', '#d69e7e', '#c08a63', '#a06d48', '#7a4d32', '#4f3124'], HAIRS = ['#17130f', '#3d2618', '#6d4526', '#c79a58', '#a8481f', '#9a9792', '#e9e4da'], EYES = ['#5b3a20', '#7d8f4e', '#5f8fb5', '#75818a'];
export const CLOTH = ['#c4c1bb', '#1d1f23', '#ff4a26', '#1f4fd1', '#12806a', '#e8b419', '#8c3fc0', '#e0679a', '#5a6068'], LEGC = ['#1d1f23', '#4b5058', '#1b2c55', '#0f5a4b', '#7a1f2b', '#b9b5ad'], SHOES = ['#ff4a26', '#f3f1ec', '#1d1f23', '#1f4fd1', '#25b07c', '#e8b419', '#e0679a'];
// [Schlüssel, Name, nur für m oder w]
export const FORMS = [['schlank', 'Schlank'], ['sport', 'Sportlich'], ['stark', 'Muskulös'], ['kraeftig', 'Kräftig']];
export const STYLES = [['kurz', 'Kurz'], ['raspel', 'Raspelkurz'], ['locken', 'Locken'], ['zopf', 'Zopf'], ['dutt', 'Dutt'], ['bob', 'Bob'], ['glatze', 'Glatze']];
export const BEARDS = [['ohne', 'Glatt rasiert'], ['schatten', 'Bartschatten'], ['tage', 'Dreitagebart'], ['voll', 'Vollbart']];
export const TOPS = [['shirt', 'T-Shirt'], ['tank', 'Ärmellos'], ['lang', 'Langarm']];
export const LEGS = [['kurz', 'Kurze Hose'], ['beides', 'Hose und Leggings'], ['leggings', 'Leggings', 'w']];
const LISTS = { form: FORMS, hair: STYLES, beard: BEARDS, top: TOPS, legs: LEGS }, COLORS = { skin: SKINS, hairc: HAIRS, eyes: EYES, topc: CLOTH, legc: LEGC, shoe: SHOES };
// Macht aus beliebigen Angaben ein gültiges Aussehen
export function tidy(o) { const l = { ...DEFAULT }; if (o?.sex == 'w') l.sex = 'w'; for (const k in LISTS) if (LISTS[k].some(q => q[0] == o?.[k] && (!q[2] || q[2] == l.sex))) l[k] = o[k]; for (const k in COLORS) if (COLORS[k][o?.[k]]) l[k] = +o[k]; if (l.sex == 'w') l.beard = 'ohne'; return l; }

const MORPH = { schlank: 0, stark: 1, kraeftig: 2 }, st = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lin = c => new T.Color(c), V = (x, y, z) => new T.Vector3(x, y, z);

// Hosenbund und Shirtsaum hängen beide am Becken, sonst schieben sie sich beim Beugen der Hüfte ineinander. share(y) = Anteil des Beckens
function belt(mesh, share) { const p = mesh.geometry.attributes.position, ji = mesh.geometry.attributes.skinIndex, jw = mesh.geometry.attributes.skinWeight, hip = mesh.skeleton.bones.findIndex(b => b.name == 'pelvis');
  for (let i = 0; i < p.count; i++) { const k = share(p.getY(i), i); if (!k) continue; let at = -1, low = 0; for (let c = 0; c < 4; c++) { if (ji.getComponent(i, c) == hip) at = c; if (jw.getComponent(i, c) < jw.getComponent(i, low)) low = c; } if (at < 0) { at = low; ji.setComponent(i, at, hip); jw.setComponent(i, at, 0); }
    let sum = 0; for (let c = 0; c < 4; c++) { const v = jw.getComponent(i, c) * (1 - k) + (c == at ? k : 0); jw.setComponent(i, c, v); sum += v; } for (let c = 0; c < 4; c++) jw.setComponent(i, c, jw.getComponent(i, c) / sum); } }

// Lage jedes Punkts zu Arm, Bein und Armloch: x = Arm (0 Schulter, 1 Ellenbogen, 2 Handgelenk), y = Armanteil, z = Bein (0 Hüfte, 1 Knie, 2 Knöchel), w = Armloch (über 0 liegt außerhalb eines ärmellosen Shirts)
function cover(mesh, rp) {
  const g = mesh.geometry, p = g.attributes.position, ji = g.attributes.skinIndex, jw = g.attributes.skinWeight, bones = mesh.skeleton.bones.map(b => b.name), out = new Float32Array(p.count * 4), along = (q, a, b) => { const d = b.clone().sub(a); return q.clone().sub(a).dot(d) / d.lengthSq(); };
  for (let i = 0; i < p.count; i++) { const q = V(p.getX(i), p.getY(i), p.getZ(i)), s = q.x > 0 ? '_l' : '_r'; let arm = 0; for (let c = 0; c < 4; c++) if (/arm|hand|index|middle|ring|pinky|thumb/.test(bones[ji.getComponent(i, c)])) arm += jw.getComponent(i, c);
    const S = rp['upperarm' + s], E = rp['lowerarm' + s], H = rp['hand' + s], u = along(q, S, E), l = along(q, E, H), h = rp['thigh' + s], k = rp['calf' + s], f = rp['foot' + s], tu = along(q, h, k), tl = along(q, k, f), sx = Math.abs(S.x);
    out.set([u < 1 ? u : 1 + Math.max(0, l), arm, tu < 1 ? tu : 1 + Math.max(0, tl), Math.abs(q.x) - (sx + .05 - .083 * st(S.y - .17, S.y - .03, q.y))], i * 4); }
  g.setAttribute('cover', new T.BufferAttribute(out, 4));
}

// Zopf: Kette aus Punkten, die der Schwerkraft folgt und am Kopf und Rücken abgleitet
const N = 9, SEG = .034, RINGS = 14;
function tail(mat) {
  const g = new T.BufferGeometry(), pos = new Float32Array(N * RINGS * 3), nor = new Float32Array(N * RINGS * 3), uv = [], ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < RINGS; j++) { uv.push(j / (RINGS - 1) * 1.2, i * .12); if (i < N - 1 && j < RINGS - 1) { const a = i * RINGS + j; ix.push(a, a + 1, a + RINGS, a + 1, a + RINGS + 1, a + RINGS); } }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; const pt = [], old = [], R = [.013, .023, .027, .027, .025, .022, .018, .012, .003], d = V(), a = V(), b = V(), t = V(); let init = false;
  const keep = (q, c, r) => { d.copy(q).sub(c); const l = d.length(); if (l < r) q.addScaledVector(d, (r - l) / (l || 1)); };
  m.userData.reset = () => { init = false; };
  m.userData.tick = (tie, out, head, back, up, dt) => {
    if (!init || pt[0]?.distanceTo(tie) > .5) { for (let i = 0; i < N; i++) { pt[i] = tie.clone().addScaledVector(out, SEG * i * .4).add(V(0, -SEG * i * .7, 0)); old[i] = pt[i].clone(); } init = true; for (let k = 0; k < 90; k++) step(1 / 60, tie, out, head, back); }
    const n = Math.max(0, Math.min(4, Math.round(dt * 60))); for (let k = 0; k < n; k++) step(1 / 60, tie, out, head, back);
    for (let i = 0; i < N; i++) { t.copy(pt[Math.min(N - 1, i + 1)]).sub(pt[Math.max(0, i - 1)]).normalize(); a.copy(up).cross(out); a.addScaledVector(t, -a.dot(t)); if (a.lengthSq() < 1e-4) a.set(1, 0, 0); a.normalize(); b.copy(t).cross(a);
      for (let j = 0; j < RINGS; j++) { const w = j / (RINGS - 1) * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w), q = (i * RINGS + j) * 3, r = R[i] * (1 + .10 * Math.sin(w * 3 + i * .5)); for (let k = 0; k < 3; k++) { const n = a.getComponent(k) * c + b.getComponent(k) * s; nor[q + k] = n; pos[q + k] = pt[i].getComponent(k) + n * r; } } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
  function step(h, tie, out, head, back) { for (let i = 1; i < N; i++) { const v = pt[i].clone().sub(old[i]).multiplyScalar(.93); old[i].copy(pt[i]); pt[i].add(v); pt[i].y -= 9.8 * h * h; }
    for (let k = 0; k < 6; k++) { pt[0].copy(tie); pt[1].copy(tie).addScaledVector(out, SEG); for (let i = 2; i < N; i++) { d.copy(pt[i]).sub(pt[i - 1]); const l = d.length(), e = (l - SEG) / (l || 1); if (i > 2) { pt[i - 1].addScaledVector(d, e * .5); pt[i].addScaledVector(d, -e * .5); } else pt[i].addScaledVector(d, -e); keep(pt[i], head, .118); keep(pt[i], back, .135); if (pt[i].y < .03) pt[i].y = .03; } } }
  return m;
}

// Liest die Zielgestalten aus dem Modell und stellt danach alles ein. set(look) kleidet um, parts sind die Netze, die Muskeln zeigen
export function dress(model, mask, shared) {
  const { root, rig } = model, rp = rig.rp, by = {}, src = new Map(), u = { uMask: { value: mask }, uTone: { value: lin('#fff') }, uHair: { value: lin('#000') }, uBrow: { value: lin('#000') }, uBeard: { value: 0 }, uScalp: { value: 0 }, uIris: { value: lin('#000') }, uLid: { value: new T.Vector3(1.6575, 1.624, 1) }, uTop: { value: 1 }, uLegs: { value: 0 }, uTopC: { value: lin('#fff') }, uLegC: { value: lin('#fff') }, uTrim: { value: lin('#fff') }, uHip: { value: [V(), V()] }, uAnt: { value: [V(), V()] }, uNeck: { value: rp.neck_01.clone().add(V(0, -.004, .02)) } };
  root.traverse(o => { if (!o.isMesh) return; const g = o.geometry; by[o.name] = o; src.set(o, { p: g.attributes.position.array.slice(), n: g.attributes.normal.array.slice(), mp: g.morphAttributes.position, mn: g.morphAttributes.normal }); g.morphAttributes = {}; o.morphTargetInfluences = undefined;
    if (o.material.name == 'shirt') belt(o, y => 1 - st(.95, 1.03, y)); if (o.material.name == 'shorts') belt(o, y => st(.80, .93, y)); if (['skin', 'shirt'].includes(o.material.name)) cover(o, rp); if (o.material.name == 'skin') { const c = g.attributes.cover; belt(o, (y, i) => c.getY(i) > .3 || y > 1.1 ? 0 : st(.80, .93, y) * (1 - st(.98, 1.05, y))); } });
  const mats = {}; root.traverse(o => { if (o.isMesh) mats[o.material.name] = o.material; }); mats.hair.side = T.DoubleSide; mats.shirt.side = T.DoubleSide; mats.hair.shadowSide = mats.shirt.shadowSide = 1; // 1 = Rückseite, sonst sprenkelt der eigene Schatten
  for (const m of Object.values(mats)) m.onBeforeCompile = s => { Object.assign(s.uniforms, u, shared); const cloth = { shirt: '1.', shorts: '.8', skin: '.55' }[m.name], cov = ['skin', 'shirt'].includes(m.name);
    s.vertexShader = 'uniform float uBreath; attribute vec2 heat; varying vec2 vHeat; varying vec3 vRest; varying vec3 vRestN;' + (cov ? 'attribute vec4 cover; varying vec4 vCover;' : '') + (m.name == 'shirt' ? 'varying vec3 vWp;' : '') + '\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + (m.name == 'shirt' ? '\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>
vHeat = heat; vRest = position; vRestN = normal;` + (cov ? ` vCover = cover;
float chest = smoothstep(1.02, 1.2, position.y) * (1. - smoothstep(1.34, 1.46, position.y)) * (1. - smoothstep(.15, .2, abs(position.x))); transformed += normal * uBreath * chest * (.004 + .004 * max(0., normal.z));` : '') + ({ skin: '\ntransformed -= normal * .009 * smoothstep(.915, .945, position.y) * (1. - smoothstep(1.02, 1.08, position.y)) * step(cover.y, .5);', shorts: '\ntransformed -= normal * .007 * smoothstep(.915, .945, position.y);' }[m.name] || '')); // Verdecktes liegt etwas tiefer, damit nichts durch das Shirt drückt
    s.fragmentShader = LOOK.head + (cov ? 'varying vec4 vCover;' : '') + (m.name == 'shirt' ? 'varying vec3 vWp; uniform vec3 uHip[2], uAnt[2];' : '') + (cloth ? LOOK.noise : '') + '\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat fabric = 1.;' + (LOOK.color[m.name] || '') + LOOK.heat)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (cloth ? folds(cloth) : ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.42, .035, .006) * hh * cov * uOn;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>' + (m.name == 'skin' ? '\nroughnessFactor = mix(roughnessFactor, .82, fabric);' : '')); }, m.customProgramCacheKey = () => m.name;
  // Zopf und Dutt sitzen am Hinterkopf
  const info = model.info, tie = V(info.tie[0], info.tie[2], -info.tie[1]), mid = V(0, rp.head.y + .085, .055), out = tie.clone().sub(mid).normalize(), band = new T.Mesh(new T.TorusGeometry(.0125, .005, 8, 20), new T.MeshStandardMaterial({ roughness: .6 })); band.quaternion.setFromUnitVectors(V(0, 0, 1), out); band.position.copy(tie).addScaledVector(out, .009);
  const bun = new T.Mesh(new T.SphereGeometry(.036, 28, 20), mats.hair.clone()); bun.material.map = mats.hair.map; bun.scale.set(1, .74, 1); bun.quaternion.setFromUnitVectors(V(0, 1, 0), out); bun.position.copy(tie).addScaledVector(out, .024); { const p = bun.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), h = p.getY(i) / .036, k = 1 + .07 * Math.sin(a * 2 + h * 7) + .03 * Math.sin(a * 9 + h * 12); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } bun.geometry.computeVertexNormals(); }
  const plait = tail(bun.material); const hb = rig.b.head; root.updateMatrixWorld(true); for (const m of [band, bun]) { m.castShadow = m.receiveShadow = true; root.add(m); m.updateMatrixWorld(true); hb.attach(m); }
  const tieL = hb.worldToLocal(tie.clone()), outL = hb.worldToLocal(tie.clone().add(out)), midL = hb.worldToLocal(mid.clone()), topL = hb.worldToLocal(mid.clone().add(V(0, 1, 0))), w = [V(), V(), V(), V(), V()];
  let form;
  function shape(f) { const at = MORPH[f]; root.traverse(o => { const s = src.get(o); if (!s) return; const P = o.geometry.attributes.position, Q = o.geometry.attributes.normal, d = at == null ? null : s.mp?.[at], e = at == null ? null : s.mn?.[at];
      for (let i = 0; i < P.count; i++) { let x = s.p[i * 3], y = s.p[i * 3 + 1], z = s.p[i * 3 + 2], a = s.n[i * 3], b = s.n[i * 3 + 1], c = s.n[i * 3 + 2]; if (d) { x += d.getX(i); y += d.getY(i); z += d.getZ(i); } if (e) { a += e.getX(i); b += e.getY(i); c += e.getZ(i); }
        if (o.material.name == 'shirt') { const k = (model.fem ? .010 : .011) * (1 - st(.93, 1.06, y)); x += a * k; z += c * k; } P.setXYZ(i, x, y, z); Q.setXYZ(i, a, b, c); } P.needsUpdate = Q.needsUpdate = true; });
    const E = by.eyeL.geometry.attributes.position; let lo = 9, hi = 0; for (let i = 0; i < E.count; i++) { lo = Math.min(lo, E.getY(i)); hi = Math.max(hi, E.getY(i)); } const c = (lo + hi) / 2, r = (hi - lo) / 2 / .014065; u.uLid.value.set(c + .0172 * r, c - .0163 * r, r); form = f; }
  return {
    parts: [by.skin, by.shirt, by.shorts], plait,
    set(l) { const changed = l.form != form; if (changed) shape(l.form); const hc = HAIRS[l.hairc], dark = lin(hc).multiplyScalar(l.hairc > 4 ? .62 : .8), style = l.hair, tied = style == 'zopf' || style == 'dutt';
      const t = lin(SKINS[l.skin]), b = lin('#d69e7e'); u.uTone.value.setRGB(t.r / b.r, t.g / b.g, t.b / b.b); u.uHair.value.copy(dark); u.uBrow.value.copy(lin(hc)).multiplyScalar(l.hairc > 2 ? .5 : .75); u.uBeard.value = { ohne: 0, schatten: .24, tage: .85, voll: .85 }[l.beard]; u.uScalp.value = { glatze: 0, raspel: .8 }[style] ?? .9; u.uIris.value.set(EYES[l.eyes]);
      mats.hair.color.set(hc).multiplyScalar(1.5); bun.material.color.copy(mats.hair.color); for (const k of ['kurz', 'locken', 'bob', 'eng']) by['h_' + k].visible = k == style || k == 'eng' && (tied || style == 'bob'); if (by.beard) by.beard.visible = l.beard == 'voll';
      bun.visible = style == 'dutt'; plait.visible = style == 'zopf'; band.visible = style == 'zopf'; band.material.color.set(SHOES[l.shoe]); mats.lash && (mats.lash.color.set(l.hairc > 2 ? '#2b1c12' : '#0a0807'));
      mats.shirt.color.set(CLOTH[l.topc]); mats.shorts.color.set(LEGC[l.legc]); mats.shoe.color.set(SHOES[l.shoe]); mats.sole.color.set(l.shoe == 1 ? '#c9c6bf' : '#f3f1ec'); mats.socks.color.set('#3a3c41');
      u.uTop.value = { tank: 0, shirt: 1, lang: 2 }[l.top]; u.uLegs.value = { kurz: 0, leggings: 1, beides: 2 }[l.legs]; by.shorts.visible = l.legs != 'leggings'; u.uTopC.value.set(CLOTH[l.topc]).multiplyScalar(.82); u.uLegC.value.set(LEGC[l.legc]); if (l.legs == 'beides') u.uLegC.value.multiplyScalar(.7).add(lin('#0b0b0d')); u.uTrim.value.set(SHOES[l.shoe]); return changed; },
    // Bei gebeugter Hüfte darf der vordere Saum nicht unter dem Oberschenkel herausschauen: uAnt zeigt zur Vorderseite des Oberschenkels
    tick(dt) { const p = rig.wp, side = V().subVectors(p.thigh_l, p.thigh_r).normalize(); ['l', 'r'].forEach((k, i) => { u.uHip.value[i].copy(p['thigh_' + k]); u.uAnt.value[i].subVectors(p['calf_' + k], p['thigh_' + k]).cross(side).normalize();
        const fold = V(0, 0, 1).applyQuaternion(rig.dl.pelvis).dot(V().subVectors(p['calf_' + k], p['thigh_' + k]).normalize()); u.uHip.value[i].addScaledVector(u.uAnt.value[i], -.4 * Math.min(1, Math.max(0, (.55 - fold) / .2))); }); // gestreckte Hüfte: Saum bleibt ganz
      if (!plait.visible) return; root.updateMatrixWorld(true); const [a, b, c, d, e] = w; hb.localToWorld(a.copy(tieL)); hb.localToWorld(b.copy(outL)).sub(a).normalize(); hb.localToWorld(c.copy(midL)); hb.localToWorld(d.copy(topL)).sub(c).normalize(); e.copy(rig.wp.spine_03).lerp(rig.wp.neck_01, .45); plait.userData.tick(a, b, c, e, d, dt); }
  };
}
