// Fitnessband: ein gespannter Schlauch, der sich um den Körper legt statt hindurchzulaufen.
// Der Körper besteht dafür aus wenigen Kapseln; jeder Strang wird Bild für Bild straff gezogen und an ihnen nach außen geschoben.
import { T } from './trainer.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), N = 17, SUB = 2, M = (N - 1) * SUB + 1, SIDES = 8, R = .008, GAP = .0095;

// Schlauch durch M Punkte, die Oberfläche wird je Bild neu berechnet
function hose(m) {
  const pos = new Float32Array(M * SIDES * 3), nor = new Float32Array(M * SIDES * 3), idx = [], g = new T.BufferGeometry();
  for (let i = 0; i < M - 1; i++) for (let k = 0; k < SIDES; k++) { const a = i * SIDES + k, b = i * SIDES + (k + 1) % SIDES, c = a + SIDES, d = b + SIDES; idx.push(a, b, c, b, d, c); }
  g.setIndex(idx); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3));
  const mesh = new T.Mesh(g, m); mesh.castShadow = true; mesh.frustumCulled = false;
  const t = V(), n = V(), b = V(), last = V(), p = V(), q = V(), a0 = V(), a1 = V();
  const at = (P, x, o) => { const i = Math.min(P.length - 2, Math.floor(x)), u = x - i, p1 = P[i], p2 = P[i + 1], p0 = P[Math.max(0, i - 1)], p3 = P[Math.min(P.length - 1, i + 2)], u2 = u * u, u3 = u2 * u;
    a0.copy(p2).sub(p0).multiplyScalar(.5); a1.copy(p3).sub(p1).multiplyScalar(.5); return o.copy(p1).multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(a0, u3 - 2 * u2 + u).addScaledVector(p2, 3 * u2 - 2 * u3).addScaledVector(a1, u3 - u2); };
  // r = Dicke, off = Versatz des zweiten Strangs beim doppelten Band
  mesh.userData.draw = (P, r, off) => {
    last.set(0, 0, 1); if (Math.abs(q.copy(P[P.length - 1]).sub(P[0]).normalize().z) > .8) last.set(0, 1, 0);
    for (let i = 0; i < M; i++) { const x = i / (M - 1) * (P.length - 1); at(P, x, p); at(P, Math.min(P.length - 1, x + .25), t); at(P, Math.max(0, x - .25), q); t.sub(q).normalize(); n.copy(last).addScaledVector(t, -last.dot(t)).normalize(); last.copy(n); b.copy(t).cross(n);
      const e = i == 0 || i == M - 1 ? .001 : r; for (let k = 0; k < SIDES; k++) { const w = k / SIDES * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), j = (i * SIDES + k) * 3; for (const [d, v] of [[0, 'x'], [1, 'y'], [2, 'z']]) { nor[j + d] = n[v] * c + b[v] * s; pos[j + d] = p[v] + (off ? off[v] : 0) + nor[j + d] * e; } } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
  return mesh;
}

// Körper als Kapseln: [Anfang, Ende, Radius am Anfang, Radius am Ende]
function capsules(rig, fem) {
  const w = rig.wp, caps = [], add = (a, b, r, s) => caps.push({ a, b, r: r + GAP, s: s + GAP, d: b.clone().sub(a), l: Math.max(1e-6, a.distanceToSquared(b)) });
  const qp = rig.dl.pelvis, qc = rig.dl.spine_03, side = (o, q, x, y, z) => V(x, y, z).applyQuaternion(q).add(o);
  for (const [s, g] of [['l', 1], ['r', -1]]) {
    add(side(w.pelvis, qp, g * .075, -.05, .0), side(w.spine_03, qc, g * .07, .02, .02), .118, .115); // Rumpf
    add(side(w.spine_03, qc, g * .075, -.02, .03), side(w.spine_03, qc, g * .085, .13, .035), fem ? .125 : .112, .085); // Brust
    add(w['upperarm_' + s], w['lowerarm_' + s], .062, .046); add(w['lowerarm_' + s], w['hand_' + s], .046, .032);
    add(w['thigh_' + s], w['calf_' + s], .098, .066); add(w['calf_' + s], w['foot_' + s], .064, .046);
  }
  add(w.neck_01, side(w.head, rig.dl.head, 0, .08, .02), .062, .10); return caps;
}

// bias zeigt je Strang dorthin, wo das Band am Körper vorbeiläuft
const WAY = { rudern: s => [s * .75, .8, 0], vorrud: s => [s, 0, .5], kreuz: s => [s * .35, 0, 1], seitheb: s => [s, 0, .25], drueck: s => [s * .55, 0, 1], front: s => [s, 0, .45], hand: () => [0, 0, 1] };

export function band(e, kind, fem) { // Farbe: g.userData.tint
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#ff4a26', roughness: .42 }), free = kind == 'bandhand', front = kind == 'bandfront', way = WAY[free ? 'hand' : front ? 'front' : e.way] || WAY.front;
  const line = s => { const h = hose(m), h2 = e.dbl ? hose(m) : null; g.add(h); if (h2) g.add(h2); return { h, h2, s, P: Array.from({ length: N }, () => V()), a: V(), b: V(), new: true }; };
  g.userData.tint = c => m.color.set(c || '#ff4a26');
  const long = free ? [line(0)] : [line(1), line(-1)], cross = free ? null : line(0), tails = e.tail ? [line(1), line(-1)] : []; for (const t of tails) t.h2 && (t.h2.visible = false);
  const d = V(), c = V(), o = V(), bias = V();
  // Punkt aus allen Kapseln herausschieben
  const push = (p, caps) => { for (const k of caps) { let u = (p.x - k.a.x) * k.d.x + (p.y - k.a.y) * k.d.y + (p.z - k.a.z) * k.d.z; u = Math.max(0, Math.min(1, u / k.l)); const r = k.r + (k.s - k.r) * u, x = p.x - k.a.x - k.d.x * u, y = p.y - k.a.y - k.d.y * u, z = p.z - k.a.z - k.d.z * u, q = x * x + y * y + z * z; if (q < r * r) { const l = Math.sqrt(q) || 1e-5, f = r / l - 1; p.x += x * f; p.y += y * f; p.z += z * f; } } if (p.y < R) p.y = R; };
  const pull = (L, a, b, caps) => { const P = L.P, z = N - 1; let n = 10;
    if (L.new || L.a.distanceTo(a) > .12 || L.b.distanceTo(b) > .12) { // neu aufspannen: im Bogen außen herum, dann straff ziehen
      n = 150; bias.set(...way(L.s)); if (free) bias.applyQuaternion(L.q); bias.normalize(); for (let i = 0; i <= z; i++) P[i].copy(a).lerp(b, i / z).addScaledVector(bias, .34 * Math.sin(Math.PI * i / z)); L.new = false; }
    else { d.copy(a).sub(L.a); c.copy(b).sub(L.b); for (let i = 0; i <= z; i++) P[i].addScaledVector(d, 1 - i / z).addScaledVector(c, i / z); }
    P[0].copy(a); P[z].copy(b); L.a.copy(a); L.b.copy(b);
    for (; n > 0; n--) for (let k = 0; k < 2; k++) for (let i = 1 + k; i < z; i += 2) { P[i].copy(P[i - 1]).add(P[i + 1]).multiplyScalar(.5); push(P[i], caps); } };
  const draw = L => { let l = 0; for (let i = 1; i < N; i++) l += L.P[i].distanceTo(L.P[i - 1]); const r = R * Math.min(1.3, Math.max(.72, Math.sqrt(.72 / l))); L.h.userData.draw(L.P, r); if (L.h2) { o.set(...way(L.s)).normalize().multiplyScalar(.012); o.x += L.s * .012 || 0; o.y -= L.s ? 0 : .016; L.h2.userData.draw(L.P, r, o); } };
  const grip = (rig, k) => rig.b['middle_01_' + k].getWorldPosition(V()).lerp(rig.b['middle_02_' + k].getWorldPosition(V()), .5);
  g.userData.tick = rig => {
    const caps = capsules(rig, fem), hands = ['l', 'r'].map(k => grip(rig, k)), lead = front ? (rig.wp.foot_l.z > rig.wp.foot_r.z ? 'l' : 'r') : '';
    if (free) { long[0].q = rig.dl.spine_03; pull(long[0], hands[0], hands[1], caps); draw(long[0]); }
    else {
      const under = kind == 'bandfoot' || front, feet = ['l', 'r'].map((k, i) => { const F = rig.wp['foot_' + (lead || k)]; return V(F.x + (i ? -.05 : .05), under ? .008 : F.y + .07, F.z + (under ? .07 : .098)); });
      long.forEach((L, i) => { pull(L, feet[i], hands[i], caps); draw(L); });
      for (let i = 0; i < N; i++) cross.P[i].copy(feet[0]).lerp(feet[1], i / (N - 1)); draw(cross);
    }
    // Freies Ende hängt aus der Faust und schwingt nach
    tails.forEach((L, i) => { const s = i ? -1 : 1, h = hands[i], tip = V(h.x + s * .03, h.y - e.tail, h.z + .03); if (L.new || L.b.distanceTo(tip) > .3) { L.b.copy(tip); L.new = false; } L.b.lerp(tip, .16); for (let j = 0; j < N; j++) { const u = j / (N - 1); L.P[j].copy(h).lerp(L.b, u); L.P[j].x += s * .018 * Math.sin(Math.PI * u); L.P[j].y += .03 * Math.sin(Math.PI * u); } L.h.userData.draw(L.P, R); });
  };
  return g;
}
