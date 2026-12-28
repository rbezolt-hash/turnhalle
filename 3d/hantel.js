// Langhantel der Level: Sie liegt in beiden Fäusten und bekommt mit jedem Level mehr Scheiben.
import { T } from './trainer.js';
// Scheiben in Wettkampffarben: Farbe, Halbmesser, Dicke in Metern
export const PLATE = { 25: ['#d8342f', .205, .058], 20: ['#2f6fd6', .2, .05], 15: ['#f0b429', .178, .044], 10: ['#2fa35a', .15, .036], 5: ['#eceae4', .115, .028] };
// Gewicht in Level n: Stange 20 kg, je Level 10 kg mehr. Zurück kommen die Scheiben je Seite, die schwerste innen
export const kilo = n => 20 + 10 * (n - 1);
export function plates(n) { let r = 5 * (n - 1); const o = []; for (const p of [25, 20, 15, 10, 5]) while (r >= p) { o.push(p); r -= p; } return o; }
export const LAND = i => .5 + .3 * i; // Sekunde, in der Scheibe i einrastet

export function hantel() {
  const g = new T.Group(), std = (c, r, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), steel = std('#ccd2dc', .3, .85), gold = std('#e8b13c', .28, .9);
  const rod = (r, l, x, m) => { const q = new T.Mesh(new T.CylinderGeometry(r, r, l, 28), m); q.rotation.z = Math.PI / 2; q.position.x = x; q.castShadow = true; g.add(q); return q; };
  const bar = [rod(.0145, 1.02, 0, steel)]; for (const s of [-1, 1]) bar.push(rod(.024, .30, s * .64, steel), rod(.034, .016, s * .49, steel));
  let discs = [], t0 = -1e9;
  // n = Level, neu: Scheiben gleiten nacheinander auf die Stange
  g.userData.load = (n, neu) => { for (const d of discs) { g.remove(d.o); d.o.traverse(q => q.geometry?.dispose()); } discs = []; for (const b of bar) b.material = n >= 10 ? gold : steel; t0 = neu ? performance.now() : -1e9;
    let x = .5; plates(n).forEach((p, i) => { const [c, r, w] = PLATE[p]; for (const s of [-1, 1]) { const o = new T.Group(), add = (r0, l, m) => { const q = new T.Mesh(new T.CylinderGeometry(r0, r0, l, 48), m); q.rotation.z = Math.PI / 2; q.castShadow = true; o.add(q); };
      add(r, w * .72, std(c, .5)); add(r * .82, w * .8, std(c, .62)); add(r * .34, w, steel); o.userData.x = s * (x + w / 2); o.position.x = o.userData.x; g.add(o); discs.push({ o, i, s }); } x += w + .003; }); };
  const a = new T.Vector3(), b = new T.Vector3(), X = new T.Vector3(1, 0, 0), grip = (rig, k, o) => rig.b['middle_01_' + k].getWorldPosition(o).lerp(rig.b['middle_02_' + k].getWorldPosition(new T.Vector3()), .55);
  g.userData.tick = rig => { grip(rig, 'l', a); grip(rig, 'r', b); g.position.copy(a).add(b).multiplyScalar(.5); g.quaternion.setFromUnitVectors(X, a.sub(b).normalize());
    const t = (performance.now() - t0) / 1000; for (const d of discs) { const k = Math.min(1, Math.max(0, (t - LAND(d.i) + .34) / .34)); d.o.visible = k > 0; d.o.position.x = d.o.userData.x + d.s * .55 * (1 - k * k); } };
  g.userData.load(1); return g;
}
