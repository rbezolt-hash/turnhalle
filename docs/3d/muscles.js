// Muskelkarte: färbt Haut- und Kleidungspunkte nach Muskelgruppen ein.
// Jeder Punkt bekommt aus Knochengewichten, Lage und Blickrichtung einen Anteil je Gruppe. Maße in Metern in der Ruhehaltung, vorn = +z.
import { T } from './trainer.js';
export const GROUPS = ['nacken', 'vschulter', 'hschulter', 'brust', 'oberruecken', 'lat', 'unterruecken', 'bauch', 'seite', 'bizeps', 'trizeps', 'po', 'vorn', 'hinten', 'waden'];
const st = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const bump = (x, a, b, s) => st(a - s, a + s, x) * (1 - st(b - s, b + s, x));

// Umrisse der Rumpfmuskeln, auf die Fläche von vorn oder hinten gesehen: [Abstand zur Mitte, Höhe]
const SHAPE = {
  brust: [[.008, 1.205], [.055, 1.17], [.115, 1.185], [.165, 1.25], [.18, 1.32], [.11, 1.38], [.008, 1.36]],
  oberruecken: [[-.02, 1.12], [.02, 1.15], [.07, 1.23], [.12, 1.29], [.15, 1.37], [.10, 1.43], [.05, 1.47], [-.02, 1.48]],
  lat: [[.022, 1.05], [.07, 1.01], [.115, 1.07], [.16, 1.17], [.19, 1.27], [.13, 1.285], [.08, 1.225], [.035, 1.13]],
  unterruecken: [[-.02, 1.17], [.018, 1.16], [.045, 1.06], [.062, .97], [.03, .925], [-.02, .91]],
  bauch: [[-.02, .88], [.035, .90], [.07, .98], [.075, 1.10], [.05, 1.165], [-.02, 1.175]],
  seite: [[.088, .95], [.13, .93], [.19, .95], [.18, 1.06], [.17, 1.13], [.12, 1.155], [.09, 1.10]]
};
// Weicher Rand: 1 innen, 0 außen
function inside(q, x, y, soft = .028) { let d = 1e9, c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [ax, ay] = q[i], [bx, by] = q[j], ex = bx - ax, ey = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey))); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t)); if ((ay > y) != (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; } return st(-soft, soft, c ? d : -d); }
// Muskelbauch am Bein: Mittellinie von oben nach unten, an den Enden schmal
const belly = (x, y, x0, y0, x1, y1, r) => { const t = (y0 - y) / (y0 - y1); if (t <= 0 || t >= 1) return 0; const w = r * Math.pow(Math.sin(Math.PI * Math.pow(t, .85)), .55); return st(-.026, .026, w - Math.abs(x - x0 - (x1 - x0) * t)); };

function weigh(mesh) {
  const g = mesh.geometry, p = g.attributes.position, n = g.attributes.normal, ji = g.attributes.skinIndex, jw = g.attributes.skinWeight, bones = mesh.skeleton.bones.map(b => b.name.replace(/_[lr]$/, '')), G = GROUPS.length, out = new Float32Array(p.count * G);
  for (let i = 0; i < p.count; i++) {
    const w = {}; for (let k = 0; k < 4; k++) { const b = bones[ji.getComponent(i, k)]; w[b] = (w[b] || 0) + jw.getComponent(i, k); }
    const x = Math.abs(p.getX(i)), y = p.getY(i), z = p.getZ(i), nz = n.getZ(i), front = st(-.15, .45, nz), back = st(-.15, .45, -nz), side = 1 - Math.max(st(.55, .9, nz), st(.55, .9, -nz));
    const arm = w.upperarm || 0, trunk = (w.pelvis || 0) + (w.spine_01 || 0) + (w.spine_02 || 0) + (w.spine_03 || 0) + (w.clavicle || 0), leg = w.thigh || 0, delt = Math.max(arm, (w.clavicle || 0) * st(.12, .17, x)) * st(1.22, 1.33, y);
    const v = {
      nacken: Math.min(1, (w.neck_01 || 0) + (w.head || 0) + trunk) * bump(y, 1.40, 1.56, .025) * (1 - st(.09, .15, x)) * Math.max(back, side * .8) * (1 - st(.08, .12, z)),
      vschulter: delt * Math.max(front, side * .75), hschulter: delt * Math.max(back, side * .55),
      brust: trunk * front * inside(SHAPE.brust, x, y),
      oberruecken: trunk * back * inside(SHAPE.oberruecken, x, y),
      lat: trunk * Math.max(back, side * .8) * inside(SHAPE.lat, x, y),
      unterruecken: trunk * back * inside(SHAPE.unterruecken, x, y),
      bauch: trunk * front * inside(SHAPE.bauch, x, y),
      seite: trunk * (1 - back * .8) * inside(SHAPE.seite, x, y),
      bizeps: arm * front * (1 - st(1.24, 1.30, y)), trizeps: arm * Math.max(back, side * .35) * (1 - st(1.24, 1.31, y)),
      po: Math.min(1, leg + trunk) * back * st(1.28, .72, Math.hypot((x - .088) / .088, (y - .865) / .082)),
      vorn: leg * front * belly(x, y, .115, .86, .165, .50, .075), hinten: leg * back * belly(x, y, .115, .80, .17, .47, .07),
      waden: (w.calf || 0) * Math.max(back, side * .4) * belly(x, y, .175, .46, .215, .22, .05)
    };
    for (let k = 0; k < G; k++) out[i * G + k] = v[GROUPS[k]];
  }
  return out;
}

// Gibt eine Funktion zurück: heat {Gruppe: 0 bis 1} schaltet die Karte ein, ohne Angabe sieht die Figur normal aus. again rechnet nach geänderter Körperform neu
export function muscles(root, parts, shared) {
  root.traverse(o => { if (o.isMesh) { const n = o.geometry.attributes.position.count; o.geometry.setAttribute('heat', new T.BufferAttribute(new Float32Array(n * 2), 2)); } });
  let w = null, last = '';
  return { again() { w = null; last = ''; }, show(heat) { shared.uOn.value = heat ? 1 : 0; if (!heat) return; const key = JSON.stringify(heat); if (key == last) return; last = key; w = w || parts.map(weigh); const h = GROUPS.map(k => heat[k] || 0), G = GROUPS.length;
    parts.forEach((o, i) => { const a = o.geometry.attributes.heat, q = w[i]; for (let v = 0; v < a.count; v++) { let m = 0, l = 0, c = 0; for (let k = 0; k < G; k++) if (h[k]) { const x = q[v * G + k]; c = Math.max(c, x); if (x * h[k] >= m) { m = x * h[k]; l = h[k]; } } a.array[v * 2] = c; a.array[v * 2 + 1] = l; } a.needsUpdate = true; }); } };
}
