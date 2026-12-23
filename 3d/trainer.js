// 3D-Trainer: Modell, inverse Kinematik und Bühne. Maße in Metern, y nach oben, Blickrichtung der Figur +z, linke Körperseite +x.
import * as T from './three.js';
const { GLTFLoader, RoomEnvironment } = T;

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), D2R = Math.PI / 180;
const X = V(1), Y = V(0, 1), Z = V(0, 0, 1), SOLE = .012;
const q0 = () => new T.Quaternion(), eul = (p, y, r) => q0().setFromEuler(new T.Euler(p * D2R, y * D2R, r * D2R, 'YXZ'));
// Drehung, die das Achsenpaar (a = Richtung, b = Nebenachse) abbildet
function frame(a, b) { const x = a.clone().normalize(), z = x.clone().cross(b).normalize(), y = z.clone().cross(x); return q0().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); }
const between = (a0, b0, a1, b1) => frame(a1, b1).multiply(frame(a0, b0).invert());

/* Pose: flache Zahlenliste, damit sich jede Größe einzeln weich interpolieren lässt */
export const BASE = {
  hip: [0, .945, 0], pel: [0, 0, 0], tw: 0, sp: [0, 0, 0], head: [0, 0, 0],          // Neigung, Drehung, Seitneigung in Grad; tw = Drehung um die eigene Längsachse
  fl: [.12, .084, 0], fr: [-.12, .084, 0], kl: [.12, 0, 1], kr: [-.12, 0, 1],  // Knöchel, Kniezeiger
  tl: [.12, 0, 1], tr: [-.12, 0, 1], ul: [0, 1, 0], ur: [0, 1, 0], bl: 0, br: 0,  // Fußrichtung, Fußrücken, Zehenbeugung
  hl: [.27, .86, .05], hr: [-.27, .86, .05], el: [.35, 0, -1], er: [-.35, 0, -1], // Handgelenk, Ellenbogenzeiger
  pl: [-1, 0, 0], pr: [1, 0, 0], dl: [0, 0, 0], dr: [0, 0, 0], cl: .28, cr: .28    // Handfläche, Fingerrichtung (0 = Unterarm), Fingerkrümmung
};
export const P = o => ({ ...BASE, ...o });
const swap = { l: 'r', r: 'l' }, side = new Set(['fl', 'kl', 'tl', 'ul', 'bl', 'hl', 'el', 'pl', 'dl', 'cl']);
export function mirror(p) { const o = {}; for (const k in p) { const v = p[k];
  if (['pel', 'sp', 'head'].includes(k)) o[k] = [v[0], -v[1], -v[2]]; else if (k == 'hip') o[k] = [-v[0], v[1], v[2]];
  else if (k == 'tw') o[k] = -v; else o[k[0] + swap[k[1]]] = Array.isArray(v) ? [-v[0], v[1], v[2]] : v; } return o; }
const flat = p => Object.keys(BASE).flatMap(k => p[k]);
function unflat(a) { const o = {}; let i = 0; for (const k in BASE) { if (Array.isArray(BASE[k])) { o[k] = [a[i], a[i + 1], a[i + 2]]; i += 3; } else o[k] = a[i++]; } return o; }

/* keys: [[Zeit in s, Pose], ...], letzte Zeit = Schleifenlänge. Monotone kubische Interpolation: weich, ohne Überschwingen in den Boden */
export function clip(keys, len) {
  const t = keys.map(k => k[0]), p = keys.map(k => flat(k[1])), n = t.length, m = p[0].map((_, j) => {
    if (n == 1) return [0]; const h = [], d = []; for (let i = 0; i < n; i++) { const k = (i + 1) % n; h[i] = (i + 1 < n ? t[i + 1] : len) - t[i]; d[i] = (p[k][j] - p[i][j]) / h[i]; }
    return t.map((_, i) => { const a = (i + n - 1) % n, x = d[a], y = d[i]; if (x * y <= 0) return 0; const w1 = 2 * h[i] + h[a], w2 = h[i] + 2 * h[a]; return (w1 + w2) / (w1 / x + w2 / y); }); });
  return s => { s = ((s % len) + len) % len; let i = n - 1; while (i > 0 && t[i] > s) i--; const k = (i + 1) % n, h = (i + 1 < n ? t[i + 1] : len) - t[i], u = n == 1 ? 0 : (s - t[i]) / h, u2 = u * u, u3 = u2 * u;
    return unflat(p[i].map((a, j) => n == 1 ? a : a * (2 * u3 - 3 * u2 + 1) + h * m[j][i] * (u3 - 2 * u2 + u) + p[k][j] * (3 * u2 - 2 * u3) + h * m[j][k] * (u3 - u2))); };
}

export class Rig {
  constructor(root) {
    this.root = root; this.b = {}; this.rp = {}; this.rq = {};
    root.updateMatrixWorld(true); root.traverse(o => { if (o.isBone) { this.b[o.name] = o; this.rp[o.name] = o.getWorldPosition(V()); this.rq[o.name] = o.getWorldQuaternion(q0()); } o.frustumCulled = false; });
    const r = this.rp; for (const s of ['l', 'r']) {
      const f = (n, a, b) => this[n + s] = b.clone().sub(a);
      f('thigh', r['thigh_' + s], r['calf_' + s]); f('calf', r['calf_' + s], r['foot_' + s]); f('uarm', r['upperarm_' + s], r['lowerarm_' + s]); f('farm', r['lowerarm_' + s], r['hand_' + s]);
      f('hand', r['hand_' + s], r['middle_01_' + s]); f('foot', r['foot_' + s], r['ball_' + s]); this['foot' + s].y = 0;
      const across = r['index_01_' + s].clone().sub(r['pinky_01_' + s]); this['palm' + s] = across.cross(this['hand' + s]).normalize().multiplyScalar(s == 'l' ? -1 : 1); // zeigt aus der Handfläche
      this['ahinge' + s] = this['uarm' + s].clone().cross(this['farm' + s]).normalize();
    }
    this.hip0 = r.thigh_l.clone().add(r.thigh_r).multiplyScalar(.5);
  }
  // Weltdrehung setzen: delta wirkt auf die Ruhehaltung
  set(n, delta) { const b = this.b[n], w = delta.clone().multiply(this.rq[n]); this.wq[n] = w; b.quaternion.copy(this.wq[b.parent.name].clone().invert().multiply(w)); this.dl[n] = delta; }
  at(n, parent) { const o = this.rp[n].clone().sub(this.rp[parent]).applyQuaternion(this.dl[parent]).add(this.wp[parent]); this.wp[n] = o; return o; }
  // Zwei-Knochen-IK: liefert Gelenk und Endpunkt; pole gibt die Beugerichtung vor
  ik(a, t, l1, l2, pole) { const d = t.clone().sub(a); let L = d.length(); const u = d.normalize(), max = (l1 + l2) * .9985; L = Math.min(Math.max(L, Math.abs(l1 - l2) + .02), max);
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = pole.clone().addScaledVector(u, -pole.dot(u)); if (p.lengthSq() < 1e-6) p.copy(Z).addScaledVector(u, -u.z); p.normalize();
    return { j: a.clone().addScaledVector(u, x).addScaledVector(p, h), e: a.clone().addScaledVector(u, L), hinge: p.clone().cross(u).normalize() }; }
  pose(p) {
    this.wq = { Root: this.rq.Root.clone() }; this.dl = { Root: q0() }; this.wp = { Root: this.rp.Root.clone() }; const v = a => V(...a);
    const Qp = eul(...p.pel).multiply(eul(0, p.tw, 0)), hip = v(p.hip); this.set('pelvis', Qp); this.wp.pelvis = this.rp.pelvis.clone().sub(this.hip0).applyQuaternion(Qp).add(hip);
    const b = this.b.pelvis; b.position.copy(this.wp.pelvis).sub(this.wp.Root).applyQuaternion(this.wq.Root.clone().invert());
    const Qs = eul(...p.sp), part = k => Qp.clone().multiply(q0().slerp(Qs, k)); let pa = 'pelvis';
    for (const [n, k] of [['spine_01', .3], ['spine_02', .62], ['spine_03', 1]]) { this.at(n, pa); this.set(n, part(k)); pa = n; }
    const Qc = part(1), Qh = eul(...p.head); this.at('neck_01', 'spine_03'); this.set('neck_01', Qc.clone().multiply(q0().slerp(Qh, .45))); this.at('head', 'neck_01'); this.set('head', Qc.clone().multiply(Qh));
    const inv = Qc.clone().invert();
    for (const s of ['l', 'r']) { const sg = s == 'l' ? 1 : -1;
      // Bein
      const h = this.at('thigh_' + s, 'pelvis'), L1 = this['thigh' + s].length(), L2 = this['calf' + s].length(), leg = this.ik(h, v(p['f' + s]), L1, L2, v(p['k' + s]));
      const rest = d => Z.clone().cross(d).normalize(), td = leg.j.clone().sub(h), cd = leg.e.clone().sub(leg.j);
      this.set('thigh_' + s, between(this['thigh' + s], rest(this['thigh' + s]), td, leg.hinge)); this.wp['calf_' + s] = leg.j;
      this.set('calf_' + s, between(this['calf' + s], rest(this['calf' + s]), cd, leg.hinge)); this.wp['foot_' + s] = leg.e;
      const toe = v(p['t' + s]), upv = v(p['u' + s]); const Qf = between(this['foot' + s], Y, toe, upv); this.set('foot_' + s, Qf);
      const ax = upv.clone().cross(toe).normalize(); this.set('ball_' + s, q0().setFromAxisAngle(ax, -p['b' + s] * D2R).multiply(Qf));
      // Schultergürtel folgt dem Arm
      const cl = this.at('clavicle_' + s, 'spine_03'), sh0 = this.rp['upperarm_' + s].clone().sub(this.rp['clavicle_' + s]).applyQuaternion(Qc).add(cl), tg = v(p['h' + s]), dir = tg.clone().sub(sh0).applyQuaternion(inv).normalize();
      const up = Math.max(0, dir.y + .15) * 24, fwd = Math.max(-.4, dir.z) * 13 - Math.max(0, -dir.x * sg) * -10;
      this.set('clavicle_' + s, Qc.clone().multiply(eul(0, -sg * fwd, sg * up)));
      const S = this.at('upperarm_' + s, 'clavicle_' + s), A1 = this['uarm' + s].length(), A2 = this['farm' + s].length(), a = this.ik(S, tg, A1, A2, v(p['e' + s]));
      const ud = a.j.clone().sub(S), fd = a.e.clone().sub(a.j), hin = a.hinge.clone(), h0 = this['ahinge' + s];
      this.set('upperarm_' + s, between(this['uarm' + s], h0, ud, hin)); this.wp['lowerarm_' + s] = a.j;
      const Qel = between(this['farm' + s], h0, fd, hin); this.wp['hand_' + s] = a.e;
      let hd = v(p['d' + s]); if (hd.lengthSq() < .01) hd = fd.clone(); const Qha = between(this['hand' + s], this['palm' + s], hd, v(p['p' + s]));
      // Unterarmdrehung: die Speiche nimmt gut die Hälfte der Handdrehung mit
      const rel = Qha.clone().multiply(Qel.clone().invert()), ax2 = fd.clone().normalize(), pr = V(rel.x, rel.y, rel.z).dot(ax2); let ang = 2 * Math.atan2(pr, rel.w); if (ang > Math.PI) ang -= 2 * Math.PI; if (ang < -Math.PI) ang += 2 * Math.PI;
      this.set('lowerarm_' + s, q0().setFromAxisAngle(ax2, ang * .55).multiply(Qel)); this.set('hand_' + s, Qha); this.tw = this.tw || {}; this.tw[s] = ang / D2R;
      const c = p['c' + s], pw = v(p['p' + s]), hdn = hd.clone().normalize(), bend = hdn.clone().cross(pw).normalize(); let hand = 'hand_' + s;
      // Ab .6 wird die Hand zur Faust: Finger liegen parallel und rollen ganz ein, der Daumen legt sich quer davor
      const w = Math.max(0, Math.min(1, (c - .6) / .35)), hr = this['hand' + s].clone().normalize(), qf = q0(), seg = (f, i) => { const n = i < 3 ? i : 2, d = this.rp[`${f}_0${n + 1}_${s}`].clone().sub(this.rp[`${f}_0${n}_${s}`]).normalize(); return d; };
      for (const f of ['index', 'middle', 'ring', 'pinky']) { let acc = 0; [68, 88, 60].forEach((m, i) => { acc += m * c * (f == 'pinky' ? 1.06 : 1); const Q = q0().setFromAxisAngle(bend, (acc - 14) * D2R).multiply(Qha);
        if (w) Q.slerp(qf.setFromAxisAngle(bend, [82, 176, 246][i] * D2R).multiply(Qha).multiply(q0().setFromUnitVectors(seg(f, i + 1), hr)), w); this.set(`${f}_0${i + 1}_${s}`, Q); }); }
      const pn = pw.clone().addScaledVector(hdn, -pw.dot(hdn)).normalize(), ac = this.rp['index_01_' + s].clone().sub(this.rp['pinky_01_' + s]).applyQuaternion(Qha).normalize();
      let acc = 0; (c > .6 ? [34, 34, 44] : [16, 20, 28]).forEach((m, i) => { acc += m * c; const tx = hdn.clone().multiplyScalar(.85 * sg).addScaledVector(bend, .5).normalize(), Q = q0().setFromAxisAngle(tx, acc * D2R).multiply(Qha);
        if (w) { const [h, n, x] = [[.62, .72, .30], [.62, .42, -.66], [.05, .12, -1]][i], to = hdn.clone().multiplyScalar(h).addScaledVector(pn, n).addScaledVector(ac, x).normalize(); Q.slerp(q0().setFromUnitVectors(seg('thumb', i + 1).applyQuaternion(Qha), to).multiply(Qha), w); } this.set(`thumb_0${i + 1}_${s}`, Q); });
    }
  }
}

export async function loadTrainer(url) {
  const g = (await new GLTFLoader().loadAsync(url)).scene, root = new T.Group(); root.add(g);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 4; } });
  return { root, rig: new Rig(g) };
}
export { T };
