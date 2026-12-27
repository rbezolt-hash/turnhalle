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
  const f = s => { s = ((s % len) + len) % len; let i = n - 1; while (i > 0 && t[i] > s) i--; const k = (i + 1) % n, h = (i + 1 < n ? t[i + 1] : len) - t[i], u = n == 1 ? 0 : (s - t[i]) / h, u2 = u * u, u3 = u2 * u;
    return unflat(p[i].map((a, j) => n == 1 ? a : a * (2 * u3 - 3 * u2 + 1) + h * m[j][i] * (u3 - 2 * u2 + u) + p[k][j] * (3 * u2 - 2 * u3) + h * m[j][k] * (u3 - u2))); };
  f.t = t; return f;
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
  // arms: nur Rumpf und Arme rechnen, ohne Beine und Finger (für steady)
  pose(p, arms) {
    this.wq = { Root: this.rq.Root.clone() }; this.dl = { Root: q0() }; this.wp = { Root: this.rp.Root.clone() }; this.arm = {}; const v = a => V(...a);
    const Qp = eul(...p.pel).multiply(eul(0, p.tw, 0)), hip = v(p.hip); this.set('pelvis', Qp); this.wp.pelvis = this.rp.pelvis.clone().sub(this.hip0).applyQuaternion(Qp).add(hip);
    const b = this.b.pelvis; b.position.copy(this.wp.pelvis).sub(this.wp.Root).applyQuaternion(this.wq.Root.clone().invert());
    const Qs = eul(...p.sp), part = k => Qp.clone().multiply(q0().slerp(Qs, k)); let pa = 'pelvis';
    for (const [n, k] of [['spine_01', .3], ['spine_02', .62], ['spine_03', 1]]) { this.at(n, pa); this.set(n, part(k)); pa = n; }
    const Qc = part(1), Qh = eul(...p.head); this.at('neck_01', 'spine_03'); this.set('neck_01', Qc.clone().multiply(q0().slerp(Qh, .45))); this.at('head', 'neck_01'); this.set('head', Qc.clone().multiply(Qh));
    const inv = Qc.clone().invert();
    for (const s of ['l', 'r']) { const sg = s == 'l' ? 1 : -1;
      if (!arms) { // Bein
      const h = this.at('thigh_' + s, 'pelvis'), L1 = this['thigh' + s].length(), L2 = this['calf' + s].length(), leg = this.ik(h, v(p['f' + s]), L1, L2, v(p['k' + s]));
      const rest = d => Z.clone().cross(d).normalize(), td = leg.j.clone().sub(h), cd = leg.e.clone().sub(leg.j);
      this.set('thigh_' + s, between(this['thigh' + s], rest(this['thigh' + s]), td, leg.hinge)); this.wp['calf_' + s] = leg.j;
      this.set('calf_' + s, between(this['calf' + s], rest(this['calf' + s]), cd, leg.hinge)); this.wp['foot_' + s] = leg.e;
      const toe = v(p['t' + s]), upv = v(p['u' + s]); const Qf = between(this['foot' + s], Y, toe, upv); this.set('foot_' + s, Qf);
      const ax = upv.clone().cross(toe).normalize(); this.set('ball_' + s, q0().setFromAxisAngle(ax, -p['b' + s] * D2R).multiply(Qf)); }
      // Schultergürtel folgt dem Arm
      const cl = this.at('clavicle_' + s, 'spine_03'), sh0 = this.rp['upperarm_' + s].clone().sub(this.rp['clavicle_' + s]).applyQuaternion(Qc).add(cl), tg = v(p['h' + s]), dir = tg.clone().sub(sh0).applyQuaternion(inv).normalize();
      const up = Math.max(0, dir.y + .15) * 24, fwd = Math.max(-.4, dir.z) * 13 - Math.max(0, -dir.x * sg) * -10;
      this.set('clavicle_' + s, Qc.clone().multiply(eul(0, -sg * fwd, sg * up)));
      const S = this.at('upperarm_' + s, 'clavicle_' + s), A1 = this['uarm' + s].length(), A2 = this['farm' + s].length(), a = this.ik(S, tg, A1, A2, v(p['e' + s]));
      const ud = a.j.clone().sub(S), fd = a.e.clone().sub(a.j), hin = a.hinge.clone(), h0 = this['ahinge' + s];
      this.set('upperarm_' + s, between(this['uarm' + s], h0, ud, hin)); this.wp['lowerarm_' + s] = a.j;
      const Qel = between(this['farm' + s], h0, fd, hin); this.wp['hand_' + s] = a.e;
      let Qha = p['Q' + s]; if (!Qha) { const d = v(p['d' + s]), l = Math.min(1, d.length() / .5), k = l * l * (3 - 2 * l), hd = fd.clone().normalize().multiplyScalar(1 - k); if (l > 0) hd.addScaledVector(d.normalize(), k); // ohne eigene Richtung folgt die Hand dem Unterarm
        Qha = between(this['hand' + s], this['palm' + s], hd, v(p['p' + s])); }
      // Unterarmdrehung: die Speiche nimmt gut die Hälfte der Handdrehung mit
      const rel = Qha.clone().multiply(Qel.clone().invert()), ax2 = fd.clone().normalize(), pr = V(rel.x, rel.y, rel.z).dot(ax2); let ang = 2 * Math.atan2(pr, rel.w); { const near = p['T' + s] || 0, turn = 2 * Math.PI; ang -= turn * Math.round((ang - near) / turn); }
      this.set('lowerarm_' + s, q0().setFromAxisAngle(ax2, ang * .55).multiply(Qel)); this.set('hand_' + s, Qha); this.arm[s] = { S, T: tg, e: a.e, j: a.j, Q: Qha, tw: ang }; this.arm.Qc = Qc; if (arms) continue;
      const c = p['c' + s], pw = this['palm' + s].clone().applyQuaternion(Qha), hdn = this['hand' + s].clone().applyQuaternion(Qha).normalize(), bend = hdn.clone().cross(pw).normalize(); let hand = 'hand_' + s;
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

/* Beruhigt die Arme einer Bewegung: Ellenbogen, Hand und Unterarmdrehung werden einmal über die ganze Schleife abgetastet und geglättet.
   Wo eine Richtung zwischen zwei Posen umschlagen würde, schwingt der Arm dadurch weich herum. Ruhige Stellen bleiben unverändert */
export function steady(rig, f, len) {
  const N = Math.max(12, Math.round(len * 48)), dt = len / N, w = i => (i % N + N) % N, raw = [], out = { l: [], r: [] }, off = { l: [], r: [] };
  for (let i = 0; i < N; i++) { rig.pose(f(i * dt), true); raw.push(rig.arm); }
  // Liefe die Hand geradewegs durch die Schulter, nimmt sie stattdessen einen Bogen außen herum
  for (const [s, sg] of [['l', 1], ['r', -1]]) {
    const R = .25, d = raw.map(a => a[s].T.clone().sub(a[s].S)), add = d.map(() => V());
    for (let i = 0; i < N; i++) if (d[i].length() < R && d[w(i - 1)].length() >= R) {
      let n = 0, m = i; while (n < N && d[w(i + n)].length() < R) { if (d[w(i + n)].length() < d[w(m)].length()) m = i + n; n++; }
      const a = d[w(i - 1)], b = d[w(i + n)]; if (n == N || a.angleTo(b) < 1.5) continue;
      const v = b.clone().sub(a).normalize(), o = d[w(m)].clone().add(V(sg, 0, .5).applyQuaternion(raw[w(m)].Qc).multiplyScalar(.2)); o.addScaledVector(v, -o.dot(v)).normalize();
      for (let k = 0; k < n; k++) { const q = d[w(i + k)], h = q.dot(o); add[w(i + k)] = o.clone().multiplyScalar(Math.max(0, -h + Math.sqrt(h * h + R * R - q.lengthSq()))); } }
    // Zwischen zwei gestreckten Haltungen schwingt der Arm im Bogen, statt unterwegs einzuknicken
    f.t.forEach((t0, k) => { const i0 = Math.round(t0 / dt), i1 = Math.round((k + 1 < f.t.length ? f.t[k + 1] : len) / dt), q = i => d[w(i)].clone().add(add[w(i)]), a = q(i0), b = q(i1), m = Math.min(a.length(), b.length()); if (raw[w(i0)][s].T.distanceTo(raw[w(i1)][s].T) < .08) return;
      for (let i = i0 + 1; i < i1; i++) { const c = q(i), l = c.length(); if (l < m) add[w(i)].addScaledVector(c, m / l - 1); } });
    const g = .045 / dt; off[s] = add.some(a => a.x || a.y || a.z) ? add.map((_, i) => { const o = V(); let W = 0; for (let k = -9; k <= 9; k++) { const e = Math.exp(-k * k / (2 * g * g)); W += e; o.addScaledVector(add[w(i + k)], e); } return o.divideScalar(W); }) : null;
  }
  const at = (p, s, i, u = 0) => { if (off[s]) { const o = off[s][w(i)].clone().lerp(off[s][w(i + 1)], u), k = 'h' + s; p[k] = [p[k][0] + o.x, p[k][1] + o.y, p[k][2] + o.z]; } return p; };
  if (off.l || off.r) for (let i = 0; i < N; i++) { rig.pose(at(at(f(i * dt), 'l', i), 'r', i), true); raw[i] = rig.arm; }
  for (const s of ['l', 'r']) {
    const pole = raw.map(({ [s]: a }) => { const u = a.e.clone().sub(a.S).normalize(), m = a.j.clone().sub(a.S); return m.addScaledVector(u, -m.dot(u)).normalize(); }), Q = raw.map(a => a[s].Q);
    const soft = (step, avg) => { // je schneller die Drehung, desto breiter wird gemittelt
      const v = step.map((_, i) => { let m = 0; for (let k = -9; k <= 9; k++) m = Math.max(m, step[w(i + k)] / dt * Math.exp(-k * k / 40)); return m; });
      return v.map((x, i) => { const g = (.022 + .10 * Math.min(1, Math.max(0, x - 7) / 14)) / dt, n = Math.min(N >> 1, Math.ceil(g * 2.6)); return avg(i, n, k => Math.exp(-k * k / (2 * g * g))); }); };
    const P = soft(pole.map((a, i) => a.angleTo(pole[w(i - 1)])), (i, n, g) => { const o = V(); for (let k = -n; k <= n; k++) o.addScaledVector(pole[w(i + k)], g(k)); return o.lengthSq() < 1e-4 ? pole[i].clone() : o.normalize(); });
    const R = soft(Q.map((q, i) => q.angleTo(Q[w(i - 1)])), (i, n, g) => { const c = Q[i], o = [0, 0, 0, 0]; for (let k = -n; k <= n; k++) { const q = Q[w(i + k)], h = g(k) * (q.dot(c) < 0 ? -1 : 1); o[0] += q.x * h; o[1] += q.y * h; o[2] += q.z * h; o[3] += q.w * h; } return new T.Quaternion(...o).normalize(); });
    // Drehung des Unterarms ohne Sprung bei 180 Grad verfolgen
    const tw = []; let last = 0, sum = 0; for (let i = 0; i < N; i++) { const p = at(f(i * dt), s, i), k = 'e' + s; p[k] = P[i].toArray(); p['Q' + s] = R[i]; p['T' + s] = last; rig.pose(p, true); tw.push(last = rig.arm[s].tw); sum += last; }
    const full = 2 * Math.PI * Math.round(sum / N / 2 / Math.PI); out[s] = P.map((p, i) => ({ p, q: R[i], t: tw[i] - full }));
  }
  return t => { const p = f(t), x = ((t % len) + len) % len / dt, i = Math.floor(x), u = x - i;
    for (const s of ['l', 'r']) { at(p, s, i, u); const a = out[s][w(i)], b = out[s][w(i + 1)]; p['e' + s] = a.p.clone().lerp(b.p, u).toArray(); p['Q' + s] = a.q.clone().slerp(b.q, u); p['T' + s] = a.t + (b.t - a.t) * u; } return p; };
}

export async function loadTrainer(url) {
  const g = (await new GLTFLoader().loadAsync(url)).scene, root = new T.Group(); root.add(g);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.map) o.material.map.anisotropy = 4; } });
  return { root, rig: new Rig(g) };
}
export { T };
