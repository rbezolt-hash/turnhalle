import { P, mirror } from './trainer.js';
/* Alle Übungen als Schlüsselposen. Meter; Figur blickt nach +z, links ist +x.
   Flache Hand: Handgelenk 5 cm über Boden. Knöchel im Stand: 8,4 cm. */
export const EX = {};
const add = (id, len, keys, o) => EX[id] = { len, keys, az: 60, look: [0, .8, 0], dist: 4.6, el: .5, ...o };
const fist = { cl: .95, cr: .95 };
const both = (o, k, l) => ({ ...o, [k + 'l']: l, [k + 'r']: [-l[0], l[1], l[2]] });
export const sym = o => { const r = {}; for (const k in o) { r[k] = o[k]; if (k.length == 2 && k[1] == 'l' && !['cl', 'bl'].includes(k)) r[k[0] + 'r'] = [-o[k][0], o[k][1], o[k][2]]; if (k == 'cl' || k == 'bl') r[k[0] + 'r'] = o[k]; } return r; };
const S = (o, x = {}) => P({ ...sym(o), ...x });           // symmetrische Pose, x überschreibt einzelne Seiten
const palms = { pl: [0, -1, 0], cl: .05, dl: [.12, 0, 1] };   // Hände flach am Boden, Finger nach vorn
const tip = { tl: [0, -1, .2], ul: [0, .2, 1], bl: 58, kl: [0, -1, .1] }; // Zehenstand in Stützpositionen

{ // Hampelmann
  const a = S({ hip: [0, .94, 0], fl: [.09, .084, 0], hl: [.26, .88, .05], el: [.8, 0, -.6], pl: [-1, 0, 0] });
  const m = S({ hip: [0, .985, 0], fl: [.25, .15, 0], hl: [.72, 1.42, .04], el: [0, -.4, -1], pl: [0, -1, .3], tl: [.2, -.5, 1], ul: [0, 1, .5] });
  const o = S({ hip: [0, .885, 0], fl: [.40, .084, 0], kl: [.4, 0, 1], tl: [.32, 0, 1], hl: [.16, 1.985, .03], el: [1, .1, -.35], pl: [-1, 0, .5] });
  add('hampel', 1.05, [[0, a], [.25, m], [.5, o], [.78, m]], { az: 16, look: [0, 1.06, 0], dist: 5.3, wide: 1.95, tall: 2.45 });
}
{ // Kniebeuge
  const a = S({ hip: [0, .94, 0], fl: [.17, .084, 0], kl: [.3, 0, 1], tl: [.25, 0, 1], hl: [.17, 1.36, .50], el: [.8, -1, 0], pl: [-.3, -1, 0], cl: .12 });
  const b = S({ hip: [0, .46, -.25], pel: [36, 0, 0], sp: [-6, 0, 0], head: [-22, 0, 0], fl: [.17, .084, 0], kl: [.38, 0, 1], tl: [.25, 0, 1], hl: [.17, 1.10, .60], el: [.8, -1, 0], pl: [-.3, -1, 0], cl: .12 });
  add('knie', 3, [[0, a], [1.25, b], [1.5, b], [2.6, a]], { az: 52, look: [0, .86, .05], wide: 1.5, tall: 2.1 });
}
const stuetz = { ...palms, ...tip, hl: [.27, .072, .37], el: [.7, 0, -1], fl: [.07, .17, -.90], sp: [-2, 0, 0] };
const LO = S({ ...stuetz, hip: [0, .41, -.07], pel: [73, 0, 0], head: [-10, 0, 0] }), LU = S({ ...stuetz, hip: [0, .215, -.04], pel: [87, 0, 0], head: [-12, 0, 0] });
add('liege', 2.6, [[0, LO], [1.1, LU], [1.25, LU], [2.2, LO]], { az: 58, look: [0, .3, -.08], el: .95, wide: 1.95, tall: 1.3, mat: [.8, 2, -.05] });
{ // Ausfallschritt im Wechsel
  const a = S({ hip: [0, .945, 0], fl: [.11, .084, 0], hl: [.30, .98, .02], el: [1, 0, -.5], pl: [-1, 0, 0] });
  const b = S({ hip: [0, .52, .02], pel: [6, 0, 0], hl: [.30, .60, .05], el: [.6, 0, -1] }, { fl: [.12, .084, .46], fr: [-.12, .175, -.47], kr: [0, -1, .4], tr: [0, -.95, .5], ur: [0, .5, .95], br: 48, hl: [.15, .86, .27], hr: [-.15, .86, .27], el: [.6, -1, -.6], er: [-.6, -1, -.6], pl: [-1, 0, 0], pr: [1, 0, 0], ...fist });
  const h = { ...b, hl: [.15, 1.10, .25], hr: [-.15, 1.10, .25], hip: [0, .80, .02], fl: [.12, .22, .30], fr: [-.12, .13, -.12], br: 30, tr: [0, -.5, 1], ur: [0, 1, .5] };
  const a2 = { ...a, hl: [.15, 1.22, .24], hr: [-.15, 1.22, .24], el: b.el, er: b.er, pl: b.pl, pr: b.pr, ...fist };
  add('ausfall', 4.4, [[0, a2], [.45, h], [1.0, b], [1.2, b], [1.75, h], [2.2, a2], [2.65, mirror(h)], [3.2, mirror(b)], [3.4, mirror(b)], [3.95, mirror(h)]], { az: 56, look: [0, .84, 0], wide: 1.5, tall: 2.1 });
}
{ // Crunch: Rückenlage, Kopf nach -z, Füße nach +z
  const base = { fl: [.13, .084, .50], kl: [0, 1, 0], tl: [.05, 0, 1], el: [1, .3, 0], pl: [0, 0, 1], cl: .3 };
  const a = S({ ...base, hip: [0, .125, 0], pel: [-88, 0, 0], sp: [2, 0, 0], head: [6, 0, 0], hl: [.12, .16, -.73], dl: [-.8, .2, -.3], pl: [0, .3, 1] });
  const b = S({ ...base, hip: [0, .125, 0], pel: [-84, 0, 0], sp: [33, 0, 0], head: [16, 0, 0], hl: [.12, .42, -.62], dl: [-.8, .3, -.3], pl: [0, -.2, 1] });
  add('crunch', 2.6, [[0, a], [1.0, b], [1.25, b], [2.3, a]], { az: 62, look: [0, .28, -.1], el: 1, wide: 1.8, tall: 1.3, mat: [.8, 2, -.1] });
}

const MAT = [.8, 2, -.05], low = { el: .95, look: [0, .3, -.05], wide: 1.95, tall: 1.3, mat: MAT }, stand = { look: [0, .9, 0], wide: 1.5, tall: 2.1 };
const rest = { hl: [.27, .90, .05], el: [.8, 0, -.6], pl: [-1, 0, 0] };
const hips = { hl: [.215, .99, -.01], el: [1, 0, -.35], pl: [-1, 0, .1], dl: [-.45, -.5, .7], cl: .25 };

{ // Wandsitzen: Wand hinter dem Rücken
  const a = S({ hip: [0, .50, -.02], pel: [-3, 0, 0], sp: [3, 0, 0], fl: [.13, .084, .41], kl: [.12, .2, 1], tl: [.12, 0, 1], hl: [.17, .64, .25], el: [1, .1, -.2], pl: [-.1, -1, 0], dl: [-.05, -.12, 1], cl: .16 });
  add('wandsitz', 3.6, [[0, a], [1.8, { ...a, hip: [0, .496, -.02], sp: [1, 0, 0] }]], { az: 58, look: [0, .72, .1], wide: 1.5, tall: 1.9, prop: 'wall', pz: -.185 });
}
{ // Aufsteiger auf den Hocker (Sitzhöhe 44 cm), Seite wechselt
  const arms = (l, r) => ({ hl: [.25, l[0], l[1]], hr: [-.25, r[0], r[1]], el: [.4, -.3, -1], er: [-.4, -.3, -1], ...fist });
  const z = .46, top = .524;
  const a = S({ hip: [0, .94, -.02], fl: [.11, .084, 0], ...rest }, arms([1.02, .12], [1.02, .12]));
  const b = S({ hip: [0, .945, .04], pel: [6, 0, 0], fl: [.11, .084, 0] }, { ...arms([.98, -.05], [1.16, .30]), fl: [.12, top + .07, z - .08], kl: [.15, .3, 1] });
  const c = S({ hip: [0, 1.05, .22], pel: [20, 0, 0], sp: [4, 0, 0], head: [-14, 0, 0] }, { ...arms([1.06, .10], [1.36, .52]), fl: [.12, top, z - .03], fr: [-.11, .17, 0], tr: [0, -.75, 1], ur: [0, 1, .75], br: 38 });
  const d = S({ hip: [0, 1.375, .43], pel: [3, 0, 0], fl: [.11, top, z - .03] }, { ...arms([1.46, .60], [1.46, .60]) });
  const d1 = S({ hip: [0, 1.30, .38], pel: [9, 0, 0] }, { ...arms([1.38, .42], [1.5, .62]), fl: [.12, top, z - .03], fr: [-.11, .72, .28], kr: [-.1, .3, 1], tr: [0, -.3, 1] });
  const e = S({ hip: [0, 1.06, .20], pel: [18, 0, 0], sp: [4, 0, 0], head: [-14, 0, 0] }, { ...arms([1.16, .18], [1.30, .46]), fl: [.12, top, z - .03], fr: [-.11, .18, -.02], tr: [0, -.75, 1], ur: [0, 1, .75], br: 34 });
  const half = [[0, a], [.4, b], [.75, c], [1.15, d1], [1.45, d], [1.65, d], [2.05, d1], [2.5, e], [2.8, { ...a, hip: [0, .93, 0], fl: [.12, .20, .12], kl: [.1, .2, 1] }]];
  add('stufe', 6.2, [...half, ...half.map(([t, p]) => [t + 3.1, mirror(p)])], { az: 60, look: [0, 1.0, .2], wide: 1.6, tall: 2.35, prop: 'chair', pz: z });
}
{ // Trizeps-Dips: Hände auf der Hockerkante hinter dem Körper
  const h = { hl: [.21, .485, -.24], dl: [.05, -.35, 1], pl: [0, -1, -.2], cl: .3, el: [.15, 0, -1], fl: [.11, .084, .62], kl: [.1, 1, .5], tl: [.1, .18, 1], ul: [0, 1, -.18] };
  const a = S({ ...h, hip: [0, .50, .02], pel: [-6, 0, 0], sp: [8, 0, 0] }), b = S({ ...h, hip: [0, .255, .04], pel: [-4, 0, 0], sp: [8, 0, 0], head: [-4, 0, 0] });
  add('dips', 2.8, [[0, a], [1.2, b], [1.4, b], [2.4, a]], { az: 62, look: [0, .55, .1], wide: 1.6, tall: 1.6, el: .7, prop: 'chair', pz: -.44 });
}
{ // Unterarmstütz
  const f = { ...tip, hl: [.17, .085, .61], el: [.3, -1, -.35], pl: [-.55, -1, 0], dl: [-.3, 0, 1], cl: .55, fl: [.07, .17, -.90] };
  const a = S({ ...f, hip: [0, .265, -.05], pel: [84, 0, 0], sp: [-4, 0, 0], head: [-10, 0, 0] });
  add('plank', 3.8, [[0, a], [1.9, S({ ...f, hip: [0, .272, -.05], pel: [84, 0, 0], sp: [-2, 0, 0], head: [-10, 0, 0] })]], { az: 58, ...low });
}
{ // Knieheben im Lauf
  const up = { pel: [-2, 0, 0], sp: [4, 0, 0] };
  const a = P({ ...up, hip: [0, .945, 0], pel: [-2, 6, 0], sp: [4, -12, 0], fl: [.10, .56, .30], kl: [.05, .4, 1], tl: [0, -.45, 1], fr: [-.09, .118, .02], tr: [0, -.12, 1], hl: [.27, .98, -.17], hr: [-.20, 1.33, .30], el: [.3, 0, -1], er: [-.4, -1, -.4], pl: [-1, 0, 0], pr: [1, 0, 0], ...fist });
  const m = P({ ...up, hip: [0, .985, 0], fl: [.10, .25, .02], kl: [.05, .2, 1], tl: [0, -.8, 1], fr: [-.09, .20, -.03], tr: [0, -.8, 1], hl: [.26, 1.10, .12], hr: [-.26, 1.10, .12], el: [.3, -.4, -1], er: [-.3, -.4, -1], pl: [-1, 0, 0], pr: [1, 0, 0], ...fist });
  add('knielauf', .84, [[0, a], [.21, m], [.42, mirror(a)], [.63, mirror(m)]], { az: 54, ...stand });
}
{ // Liegestütz mit Drehung
  const turn = P({ ...LO, hip: [0, .47, -.07], pel: [70, 0, 0], sp: [0, 0, 0], fl: [.07, .178, -.90], fr: [-.07, .178, -.90] });
  const R = { ...turn, pel: [70, 0, 0], tw: 62, sp: [0, 24, 0], head: [0, 14, 0], hip: [0, .46, -.10], hr: [-.02, .072, .37], er: [0, .2, -1], dr: [-.1, 0, 1], hl: [.12, 1.14, .34], el: [0, -.3, -1], pl: [1, 0, .2], dl: [0, 1, 0], cl: .08, kl: [1, -.4, 0], kr: [1, -.4, 0], tl: [.75, -.66, .1], ul: [.62, .75, .5], tr: [.75, -.66, .1], ur: [.62, .75, .5], bl: 20, br: 20 };
  add('liegerot', 7.2, [[0, LO], [.9, LU], [1.05, LU], [1.8, LO], [2.6, R], [2.9, R], [3.6, LO], [4.5, LU], [4.65, LU], [5.4, LO], [6.2, mirror(R)], [6.5, mirror(R)]], { az: 50, ...low, look: [0, .48, -.05], tall: 1.5 });
}
{ // Seitstütz auf dem rechten Unterarm, Brust zur Kamera (+x)
  const a = P({ hip: [0, .385, -.05], pel: [78.5, 0, 0], tw: 90, sp: [0, 0, 0], head: [0, 0, 4], fl: [.02, .19, -.89], fr: [.0, .085, -.87], kl: [1, 0, 0], kr: [1, 0, 0], tl: [1, 0, -.1], tr: [1, 0, -.1], ul: [0, 1, .3], ur: [0, 1, .3], hr: [.27, .09, .41], er: [-.6, -1, 0], dr: [1, 0, .1], pr: [0, -1, 0], cr: .3, hl: [.0, 1.12, .36], el: [-1, 0, .3], pl: [1, 0, 0], dl: [0, 1, 0], cl: .08 });
  add('seit', 3.8, [[0, a], [1.9, { ...a, hip: [0, .397, -.05] }]], { az: 78, ...low, look: [0, .48, -.05], tall: 1.5 });
}
{ // Burpee
  const s0 = S({ hip: [0, .94, 0], fl: [.13, .084, 0], ...rest }), arm = { ...palms, hl: [.25, .072, .42], el: [.7, 0, -1] };
  const sq = S({ hip: [0, .40, -.10], pel: [62, 0, 0], sp: [22, 0, 0], head: [-34, 0, 0], fl: [.15, .13, -.02], kl: [.55, .3, 1], tl: [.2, -.45, 1], bl: 26, ...arm });
  const fly = S({ hip: [0, .60, -.12], pel: [78, 0, 0], sp: [6, 0, 0], head: [-20, 0, 0], ...tip, fl: [.09, .28, -.52], kl: [.1, -.3, 1], ...arm });
  const pl = S({ ...stuetz, hip: [0, .41, -.02], pel: [73, 0, 0], head: [-10, 0, 0], hl: [.25, .072, .42], fl: [.08, .17, -.85] });
  const cr = S({ hip: [0, .60, -.17], pel: [34, 0, 0], sp: [6, 0, 0], head: [-20, 0, 0], fl: [.15, .084, 0], kl: [.4, 0, 1], hl: [.32, .72, -.18], el: [.6, 0, -1], pl: [-1, 0, 0] });
  const ju = S({ hip: [0, 1.17, 0], fl: [.11, .26, -.02], tl: [0, -1, .45], ul: [0, .45, 1], hl: [.18, 2.20, .05], el: [1, 0, -.3], pl: [-1, 0, .3] });
  const la = S({ hip: [0, .82, -.06], pel: [14, 0, 0], fl: [.14, .084, 0], kl: [.3, 0, 1], hl: [.38, 1.12, .20], el: [.6, -.5, -1], pl: [-.5, -1, 0] });
  add('burpee', 3.6, [[0, s0], [.55, sq], [.72, sq], [.9, fly], [1.1, pl], [1.4, pl], [1.6, fly], [1.8, sq], [2.1, cr], [2.45, ju], [2.8, la], [3.15, s0]], { az: 56, look: [0, 1.02, -.1], wide: 1.9, tall: 2.6, mat: [.9, 2.1, -.2] });
}
{ // Bergsteiger
  const b = { ...LO, hip: [0, .43, -.07], pel: [74, 0, 0], sp: [6, 0, 0] };
  const a = P({ ...b, fl: [.09, .24, -.20], kl: [.1, -.6, 1], tl: [0, -.9, .5], ul: [0, .5, .9], bl: 10 }), m = P({ ...b, hip: [0, .49, -.07], fl: [.08, .30, -.46], fr: [-.08, .30, -.46], kl: [.1, -.35, 1], kr: [-.1, -.35, 1], bl: 20, br: 20 });
  add('berg', 1.0, [[0, a], [.25, m], [.5, mirror(a)], [.75, m]], { az: 58, ...low });
}
{ // Schulterbrücke: Rücken unten, Kopf nach -z
  const h = { hl: [.29, .075, .02], el: [1, .2, 0], pl: [0, -1, 0], dl: [.05, 0, 1], cl: .06, fl: [.13, .084, .43], kl: [.05, 1, .2], tl: [.08, 0, 1] };
  const a = S({ ...h, hip: [0, .125, 0], pel: [-89, 0, 0], sp: [2, 0, 0], head: [6, 0, 0] }), b = S({ ...h, hip: [0, .375, .055], pel: [-117, 0, 0], sp: [10, 0, 0], head: [28, 0, 0] });
  add('bruecke', 3, [[0, a], [1.1, b], [1.6, b], [2.7, a]], { az: 62, ...low, look: [0, .3, -.1] });
}
{ // Superman: Bauchlage
  const lie = { ul: [0, .1, 1], tl: [0, -.12, -1], kl: [0, -1, 0] };
  const a = S({ ...lie, ul: [0, -1, .1], hip: [0, .18, -.05], pel: [91, 0, 0], sp: [0, 0, 0], head: [-18, 0, 0], fl: [.10, .12, -.91], hl: [.20, .10, .95], el: [1, -.1, 0], pl: [0, -1, 0], cl: .08 });
  const b = S({ ...lie, ul: [0, -1, .3], hip: [0, .175, -.05], pel: [88, 0, 0], sp: [-24, 0, 0], head: [-6, 0, 0], fl: [.11, .30, -.88], hl: [.21, .50, .87], el: [1, -.3, 0], pl: [0, -1, .2], cl: .08 });
  add('superman', 3.2, [[0, a], [1.2, b], [1.7, b], [2.8, a]], { az: 62, ...low });
}
{ // Fahrrad-Crunch
  const a = P({ hip: [0, .13, 0], pel: [-80, 0, 0], sp: [34, 24, 0], head: [12, 4, 0], fl: [.08, .28, .83], kl: [0, 1, 0], tl: [0, .7, 1], ul: [0, 1, -.7], fr: [-.10, .47, .35], kr: [.1, 1, -.7], tr: [0, .3, 1], ur: [0, 1, -.3],
    hl: [.10, .50, -.50], hr: [-.13, .42, -.60], el: [.8, .4, .5], er: [-1, .1, -.1], dl: [-.8, .3, -.3], dr: [.8, .3, -.3], pl: [0, -.2, 1], pr: [0, -.2, 1], cl: .3, cr: .3 });
  const m = P({ ...a, sp: [33, 0, 0], head: [12, 0, 0], fl: [.09, .40, .60], fr: [-.09, .40, .60], kl: [0, 1, -.3], kr: [0, 1, -.3], hl: [.12, .45, -.58], hr: [-.12, .45, -.58], el: [1, .3, .1], er: [-1, .3, .1] });
  add('rad', 2.4, [[0, a], [.6, m], [1.2, mirror(a)], [1.8, m]], { az: 62, ...low, look: [0, .34, .05] });
}
{ // Beinheben
  const h = { hip: [0, .12, 0], pel: [-89, 0, 0], sp: [2, 0, 0], head: [8, 0, 0], hl: [.27, .075, .03], el: [1, .2, 0], pl: [0, -1, 0], dl: [0, 0, 1], cl: .06, kl: [0, 1, -.2] };
  const a = S({ ...h, fl: [.07, .20, .87], tl: [0, .65, 1], ul: [0, 1, -.65] }), b = S({ ...h, pel: [-84, 0, 0], fl: [.07, .98, .10], tl: [0, 1, .55], ul: [0, .55, -1], kl: [0, .2, -1] });
  const m = S({ ...h, pel: [-87, 0, 0], fl: [.07, .73, .61], tl: [0, 1, .5], ul: [0, .7, -.8], kl: [0, 1, -1] });
  add('beinheben', 3.6, [[0, a], [.8, m], [1.5, b], [1.7, b], [2.5, m], [3.4, a]], { az: 62, ...low, look: [0, .42, 0], tall: 1.5 });
}
{ // Seitlicher Ausfallschritt, Füße bleiben breit
  const h = { hl: [.10, 1.18, .27], el: [1, -.6, 0], pl: [-1, 0, 0], dl: [-.4, .6, .5], cl: .7, fl: [.47, .084, 0], kl: [.4, 0, 1], tl: [.3, 0, 1] };
  const a = S({ ...h, hip: [0, .80, -.02], pel: [6, 0, 0] });
  const b = S({ ...h, pel: [30, 0, 0], sp: [2, 0, 0], head: [-20, 0, 0] }, { hip: [.29, .50, -.22], hl: [.38, .87, .26], hr: [.18, .87, .26] });
  add('seitaus', 4.4, [[0, a], [1, b], [1.2, b], [2.2, a], [3.2, mirror(b)], [3.4, mirror(b)]], { az: 14, look: [0, .82, 0], wide: 1.7, tall: 2.0 });
}
{ // Schattenboxen
  const st = { hip: [0, .885, 0], fl: [.13, .084, .20], fr: [-.15, .11, -.22], tl: [-.1, 0, 1], tr: [-.7, -.18, 1], br: 14, kl: [0, 0, 1], kr: [-.5, 0, 1], ...fist, dl: [0, 0, 0] };
  const g = P({ ...st, pel: [4, -22, 0], sp: [4, -6, 0], head: [0, 26, 0], hl: [.12, 1.40, .32], hr: [-.12, 1.38, .22], el: [.5, -1, 0], er: [-.5, -1, 0], pl: [-1, 0, -.2], pr: [1, 0, -.2] });
  const j = P({ ...g, hip: [0, .88, .05], pel: [6, -34, 0], sp: [4, -10, 0], head: [0, 42, 0], hl: [.05, 1.43, .74], el: [.5, -1, 0], pl: [0, -1, 0] });
  const c = P({ ...g, hip: [0, .87, .06], pel: [8, 18, 0], sp: [4, 22, 0], head: [0, -36, 0], hr: [.0, 1.42, .74], er: [-.6, -1, 0], pr: [0, -1, 0], tr: [-.2, -.6, 1], fr: [-.15, .15, -.20], br: 36, hl: [.13, 1.40, .20] });
  add('boxen', 2, [[0, g], [.28, j], [.36, j], [.66, g], [.94, c], [1.04, c], [1.4, g], [1.7, { ...g, hip: [0, .895, 0] }]], { az: 48, ...stand });
}
const vf = { fl: [.10, .075, -.40], tl: [0, -.1, -1], ul: [0, -1, .1], kl: [0, -.6, 1], hl: [.19, .072, .44], ...palms, el: [.4, 0, -1] };
const VF = S({ ...vf, hip: [0, .485, 0], pel: [84, 0, 0], sp: [0, 0, 0], head: [-6, 0, 0] });
{ // Vierfüßler diagonal
  const b = P({ ...VF, hip: [-.02, .485, .01], hl: [.17, .60, .92], el: [1, -.2, 0], pl: [-1, 0, 0], dl: [0, 0, 1], fr: [-.10, .56, -.86], kr: [0, -1, 0], tr: [0, -.9, -.25], ur: [0, -.25, .9], br: 0 });
  add('vier', 5, [[0, VF], [1.0, b], [1.6, b], [2.5, VF], [3.5, mirror(b)], [4.1, mirror(b)]], { az: 60, ...low, look: [0, .42, .02], tall: 1.4 });
}
{ // Wadenheben
  const a = S({ hip: [0, .94, 0], fl: [.10, .084, 0], ...hips }), b = S({ hip: [0, 1.02, .035], fl: [.10, .168, .035], tl: [.08, -.85, 1], ul: [0, 1, .85], bl: 40, ...hips, hl: [.215, 1.07, .025] });
  add('waden', 2.6, [[0, a], [.9, b], [1.3, b], [2.3, a]], { az: 52, ...stand });
}
{ // Sprungkniebeuge
  const d = S({ hip: [0, .50, -.23], pel: [36, 0, 0], sp: [-4, 0, 0], head: [-24, 0, 0], fl: [.17, .084, 0], kl: [.38, 0, 1], tl: [.25, 0, 1], hl: [.12, 1.02, .34], el: [.8, -1, -.2], pl: [-1, 0, 0], cl: .6 });
  const j = S({ hip: [0, 1.20, 0], fl: [.13, .29, -.02], tl: [.05, -1, .45], ul: [0, .45, 1], hl: [.33, 1.06, -.16], el: [.5, .2, -1], pl: [-1, 0, 0], cl: .3 });
  const o = S({ hip: [0, .955, 0], fl: [.15, .14, 0], tl: [.1, -.6, 1], ul: [0, 1, .6], bl: 32, hl: [.32, 1.02, 0], el: [.5, 0, -1], pl: [-1, 0, 0], cl: .4 });
  add('sprung', 2, [[0, d], [.2, d], [.42, o], [.68, j], [.94, o], [1.4, d]], { az: 52, look: [0, 1.0, -.03], wide: 1.6, tall: 2.45 });
}
{ // Armkreisen rückwärts
  const R = .30, keys = []; for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI * 2; keys.push([i * .225, S({ hip: [0, .94, 0], fl: [.13, .084, 0], hl: [.68, 1.43 + Math.sin(w) * R, Math.cos(w) * R - .03], el: [0, -1, -.6], pl: [0, -1, .2], cl: .08 })]); }
  add('armkreis', 1.8, keys, { az: 30, look: [0, .95, 0], wide: 1.8, tall: 2.2 });
}
{ // Rumpfbeuge
  const a = S({ hip: [0, .94, 0], fl: [.11, .084, 0], hl: [.19, 1.97, .02], el: [1, 0, -.3], pl: [-1, 0, .2], cl: .1 });
  const m = S({ hip: [0, .925, -.09], pel: [48, 0, 0], sp: [22, 0, 0], head: [6, 0, 0], fl: [.11, .084, 0], hl: [.24, .96, .62], el: [1, 0, 0], pl: [-.6, -1, 0], cl: .15 });
  const b = S({ hip: [0, .915, -.11], pel: [92, 0, 0], sp: [52, 0, 0], head: [18, 0, 0], fl: [.11, .084, 0], hl: [.15, .20, .15], el: [1, 0, -.2], pl: [-.3, 0, -1], cl: .2 });
  add('beuge', 6, [[0, a], [.4, a], [1.5, m], [2.5, b], [3.9, b], [4.9, m]], { az: 66, look: [0, 1.0, .05], wide: 1.6, tall: 2.35 });
}
add('katze', 5, [[0, S({ ...vf, hip: [0, .475, .0], pel: [62, 0, 0], sp: [46, 0, 0], head: [34, 0, 0] })], [1, S({ ...vf, hip: [0, .475, .0], pel: [62, 0, 0], sp: [46, 0, 0], head: [34, 0, 0] })], [2.5, S({ ...vf, hip: [0, .485, .0], pel: [102, 0, 0], sp: [-34, 0, 0], head: [-26, 0, 0] })], [3.5, S({ ...vf, hip: [0, .485, .0], pel: [102, 0, 0], sp: [-34, 0, 0], head: [-26, 0, 0] })]], { az: 66, ...low, look: [0, .42, .02], tall: 1.3, wide: 1.6 });
{ // Kobra
  const h = { ...palms, hl: [.24, .072, .30], el: [.5, .3, -1], fl: [.10, .10, -.93], tl: [0, -.12, -1], ul: [0, -1, .1], kl: [0, -1, 0] };
  const a = S({ ...h, hip: [0, .185, -.07], pel: [91, 0, 0], sp: [-2, 0, 0], head: [-16, 0, 0] }), b = S({ ...h, hip: [0, .185, -.07], pel: [78, 0, 0], sp: [-46, 0, 0], head: [-14, 0, 0], el: [.35, 0, -1] });
  add('kobra', 5, [[0, a], [1.6, b], [3.1, b], [4.6, a]], { az: 60, ...low, look: [0, .34, -.1] });
}
{ // Haltung des Kindes
  const h = { fl: [.12, .075, -.36], tl: [0, -.1, -1], ul: [0, -1, .1], kl: [.45, -.3, 1], ...palms, hl: [.20, .072, .70], el: [1, .2, 0] };
  const a = S({ ...h, hip: [0, .285, -.27], pel: [80, 0, 0], sp: [27, 0, 0], head: [-8, 0, 0] });
  add('kind', 5, [[0, a], [2.5, S({ ...h, hip: [0, .275, -.29], pel: [79, 0, 0], sp: [29, 0, 0], head: [-8, 0, 0] })]], { az: 62, ...low, look: [0, .3, .05], wide: 1.6 });
}
{ // Seitbeuge
  const h = { hip: [0, .94, 0], fl: [.17, .084, 0], hl: [.10, 1.97, .0], el: [1, 0, -.2], pl: [-1, 0, 0], cl: .06 };
  const a = S(h), b = S(h, { hip: [.05, .935, 0], pel: [0, 0, -7], sp: [0, 0, -30], head: [0, 0, -4], hl: [.60, 1.70, 0], hr: [.48, 1.82, 0], pl: [-.4, -1, 0], pr: [.4, 1, 0], er: [-1, .6, 0], el: [.6, -1, 0] });
  add('seitbeuge', 6, [[0, a], [1.3, b], [2.2, b], [3, a], [4.3, mirror(b)], [5.2, mirror(b)]], { az: 10, look: [0, 1.04, 0], wide: 1.8, tall: 2.4 });
}
{ // Hüftbeuger-Dehnung: rechtes Knie am Boden, linker Fuß vorn
  const h = { fl: [.12, .084, .42], kl: [0, .3, 1], fr: [-.11, .075, -.50], tr: [0, -.1, -1], ur: [0, -1, .1], kr: [0, -.5, 1], sp: [-4, 0, 0], el: [.8, 0, -.6], er: [-.8, 0, -.6], pl: [-.1, -1, 0], pr: [.1, -1, 0], dl: [-.35, 0, 1], dr: [.35, 0, 1], cl: .16, cr: .16 };
  const a = P({ ...h, hip: [0, .50, -.03], pel: [-4, 0, 0], hl: [.17, .69, .28], hr: [.03, .70, .28] }), b = P({ ...h, hip: [0, .455, .11], pel: [-2, 0, 0], sp: [-10, 0, 0], hl: [.17, .68, .36], hr: [.03, .69, .36] });
  add('hueft', 5.4, [[0, a], [1.6, b], [3.6, b], [5, a]], { az: 64, look: [0, .68, 0], wide: 1.6, tall: 1.8, mat: [.8, 1.8, 0] });
}
{ // Herabschauender Hund
  const h = { ...palms, hl: [.22, .072, .46], el: [1, 0, -.2], fl: [.13, .10, -.40], tl: [.05, -.12, 1], bl: 8, kl: [.1, 0, 1] };
  add('hund', 4.6, [[0, S({ ...h, hip: [0, .88, -.17], pel: [140, 0, 0], sp: [6, 0, 0], head: [2, 0, 0] })], [2.3, S({ ...h, hip: [0, .895, -.19], pel: [142, 0, 0], sp: [2, 0, 0], head: [4, 0, 0] })]], { az: 66, look: [0, .48, .02], wide: 1.8, tall: 1.6, mat: [.8, 2, 0] });
}

/* ---- Klimmzugstange: Stange auf 2,30 m, Handgelenke knapp darunter, Griff von oben ---- */
const bar = { hl: [.27, 2.215, -.01], dl: [.02, 1, .1], pl: [0, -.1, 1], cl: .8, el: [1, -.3, -.5] };
const legs = (y, z) => ({ fl: [.08, y, z], kl: [.1, .1, 1], tl: [.05, -.8, .7], ul: [0, .7, .8] });
const HANG = S({ ...bar, hip: [0, 1.225, -.03], pel: [-2, 0, 0], head: [-4, 0, 0], ...legs(.385, -.10) });
const TOP = S({ ...bar, hip: [0, 1.665, -.13], pel: [-7, 0, 0], sp: [-10, 0, 0], head: [-6, 0, 0], ...legs(.86, -.30), el: [.8, -1, .05] });
const frameView = { az: 38, look: [0, 1.3, 0], wide: 1.8, tall: 2.75, el: .3, prop: 'bar' };
add('klimm', 4, [[0, HANG], [.3, HANG], [1.6, TOP], [1.9, TOP], [3.7, HANG]], frameView);
{ // Negativer Klimmzug: vom Hocker hochspringen, langsam ablassen
  const on = S({ ...bar, hip: [0, 1.26, -.03], pel: [2, 0, 0], head: [-6, 0, 0], fl: [.10, .524, .02], kl: [.1, 0, 1], tl: [.05, 0, 1] });
  const push = S({ ...bar, hip: [0, 1.42, -.07], pel: [-2, 0, 0], sp: [-4, 0, 0], head: [-6, 0, 0], fl: [.10, .60, .02], tl: [.05, -.9, 1], ul: [0, 1, .9], kl: [.1, 0, 1] });
  const top = { ...TOP, ...S(legs(.86, -.06)), hip: TOP.hip, pel: TOP.pel, sp: TOP.sp, head: TOP.head, hl: TOP.hl, hr: TOP.hr, dl: TOP.dl, dr: TOP.dr, pl: TOP.pl, pr: TOP.pr, el: TOP.el, er: TOP.er, cl: TOP.cl, cr: TOP.cr };
  const low2 = S({ ...bar, hip: [0, 1.27, -.03], pel: [-2, 0, 0], head: [-4, 0, 0], fl: [.10, .56, -.02], kl: [.1, 0, 1], tl: [.05, -.3, 1], ul: [0, 1, .3] });
  add('negativ', 6.4, [[0, on], [.5, push], [1.0, top], [1.4, top], [5.2, low2], [5.6, on]], { ...frameView, prop: 'barchair', pz: 0 });
}
add('haengen', 5, [[0, HANG], [2.5, { ...HANG, hip: [0, 1.215, .01], pel: [2, 0, 0], fl: [.08, .375, .04], fr: [-.08, .375, .04] }]], frameView);
{ // Knieheben im Hang
  const b = S({ ...bar, hip: [0, 1.235, .02], pel: [-24, 0, 0], sp: [12, 0, 0], head: [6, 0, 0], fl: [.09, 1.03, .36], kl: [.1, 1, .8], tl: [.05, -.35, 1], ul: [0, 1, .35] });
  add('hangknie', 3, [[0, HANG], [1.0, b], [1.35, b], [2.7, HANG]], { ...frameView, az: 58 });
}
{ // Brustdreher im Vierfüßler: Arm unter dem Körper durchfädeln, dann zur Decke öffnen
  const a = P({ ...VF, hip: [0, .47, -.03], sp: [8, -34, 0], head: [6, -22, 0], hl: [-.36, .12, .36], dl: [-1, -.1, .1], pl: [0, .3, 1], el: [.6, -.4, -.6], hr: [-.22, .072, .46] });
  const b = P({ ...VF, hip: [0, .485, -.01], sp: [-2, 52, 0], head: [0, 36, 0], hl: [.32, 1.08, .42], dl: [.1, 1, 0], pl: [.6, 0, .8], el: [.2, -.3, -1], hr: [-.19, .072, .44] });
  const m = P({ ...VF, sp: [2, 8, 0], head: [2, 6, 0], hl: [.30, .50, .52], dl: [.3, -.3, 1], pl: [0, -1, 0], el: [1, .3, -.6] });
  add('dreher', 5, [[0, a], [.3, a], [1.3, m], [2.3, b], [3, b], [4, m]], { az: 48, ...low, look: [0, .52, .05], tall: 1.6 });
}

{ // Rudern im Sitzen, Band um die Fußsohlen
  const h = { sp: [0, 0, 0], fl: [.08, .085, .47], kl: [.05, 1, 0], tl: [.08, 1, .12], ul: [0, .12, -1], pl: [-1, 0, 0], cl: .95 };
  const a = S({ ...h, hip: [0, .115, -.34], pel: [10, 0, 0], head: [-4, 0, 0], hl: [.15, .38, .24], el: [.5, -.6, 0] }), b = S({ ...h, hip: [0, .115, -.34], pel: [-5, 0, 0], sp: [-7, 0, 0], head: [8, 0, 0], hl: [.19, .315, -.20], el: [.35, -.1, -1], dl: [-.1, .1, 1] });
  add('rudern', 3, [[0, a], [1, b], [1.4, b], [2.6, a]], { az: 58, ...low, look: [0, .40, 0], tall: 1.35, wide: 1.75, way: 'rudern', prop: 'band' });
}
{ // Band auf Schulterhöhe auseinanderziehen
  const h = { hip: [0, .925, 0], fl: [.13, .084, 0], kl: [.2, 0, 1], pl: [0, -1, 0], el: [.5, -1, -.2], cl: .95 };
  const a = S({ ...h, hl: [.17, 1.36, .50] }), b = S({ ...h, sp: [-4, 0, 0], hl: [.66, 1.37, .10], pl: [0, -1, .2], el: [.2, -1, -.5] });
  add('bandzieh', 2.8, [[0, a], [1, b], [1.35, b], [2.4, a]], { az: 34, ...stand, wide: 1.75, prop: 'bandhand' });
}
{ // Einbeinige Schulterbrücke: linker Fuß steht, rechtes Bein gestreckt
  const h = { hl: [.29, .075, .02], hr: [-.29, .075, .02], el: [1, .2, 0], er: [-1, .2, 0], pl: [0, -1, 0], pr: [0, -1, 0], dl: [.05, 0, 1], dr: [-.05, 0, 1], cl: .06, cr: .06, fl: [.09, .084, .43], kl: [.05, 1, .2], tl: [.06, 0, 1], kr: [0, 1, -.5], tr: [0, .9, .8], ur: [0, .8, -.9] };
  const a = P({ ...h, hip: [0, .125, 0], pel: [-89, 0, 0], sp: [2, 0, 0], head: [6, 0, 0], fr: [-.09, .52, .72] }), b = P({ ...h, hip: [0, .365, .055], pel: [-116, 0, 0], sp: [10, 0, 0], head: [27, 0, 0], fr: [-.09, .78, .76] });
  add('einbein', 3, [[0, a], [1.1, b], [1.6, b], [2.7, a]], { az: 62, ...low, look: [0, .36, 0], tall: 1.4 });
}
{ // Reverse Plank: Körper gestreckt, Blick nach oben
  const a = S({ hip: [0, .40, .0], pel: [-65, 0, 0], sp: [-4, 0, 0], head: [6, 0, 0], fl: [.08, .092, .80], kl: [0, 1, .3], tl: [.12, 1, .45], ul: [0, .45, -1], hl: [.21, .072, -.43], el: [.5, 0, -1], pl: [0, -1, 0], dl: [.15, 0, 1], cl: .05 });
  add('rplank', 3.8, [[0, a], [1.9, { ...a, hip: [0, .409, 0] }]], { az: 66, ...low, look: [0, .36, .1] });
}
{ // Dead Bug: Arm und gegenüberliegendes Bein strecken
  const c = S({ hip: [0, .10, 0], pel: [-88, 0, 0], sp: [2, 0, 0], head: [6, 0, 0], fl: [.10, .55, .44], kl: [0, 1, -.4], tl: [0, .5, 1], ul: [0, 1, -.5], hl: [.19, .69, -.42], el: [.8, 0, .4], pl: [-1, 0, 0], dl: [0, 1, 0], cl: .08 });
  const b = P({ ...c, fl: [.09, .20, .87], tl: [0, .65, 1], ul: [0, 1, -.65], hr: [-.21, .22, -.98], er: [-.8, .3, 0], pr: [.6, .6, 0], dr: [0, .1, -1] });
  add('deadbug', 5, [[0, c], [1.2, b], [1.6, b], [2.5, c], [3.7, mirror(b)], [4.1, mirror(b)]], { az: 62, ...low, look: [0, .38, -.05], tall: 1.45 });
}
// Feste Seiten für Programme, in denen links und rechts einzeln stehen (seit zeigt den rechten Unterarm, einbein den linken Fuß)
const other = (n, id) => EX[n] = { ...EX[id], keys: EX[id].keys.map(([t, p]) => [t, mirror(p)]), az: -EX[id].az };
EX.seitre = EX.seit; other('seitli', 'seit'); EX.einli = EX.einbein; other('einre', 'einbein');
/* ---------- Nacken und Haltung ---------- */
{ // Doppelkinn im Liegen: Kinn einziehen, Kopf knapp anheben
  const h = { hip: [0, .125, 0], pel: [-89, 0, 0], hl: [.29, .075, .02], el: [1, .2, 0], pl: [0, -1, 0], dl: [.05, 0, 1], cl: .06, fl: [.13, .084, .43], kl: [.05, 1, .2], tl: [.08, 0, 1] };
  const a = S({ ...h, sp: [2, 0, 0], head: [2, 0, 0] }), b = S({ ...h, sp: [3, 0, 0], head: [21, 0, 0] });
  add('kopf', 5, [[0, a], [1.1, b], [3.6, b], [4.6, a]], { az: 74, el: .6, look: [0, .24, -.42], wide: 1.05, tall: .78, mat: [.8, 2, -.05], cue: [[1.1, 3.6, 'Halten']] });
}
{ // Seitliche Nackendehnung, Kopf zur rechten Schulter
  const h = { hip: [0, .94, 0], fl: [.12, .084, 0], hl: [.33, .84, .02], el: [.6, 0, -1], pl: [-1, 0, 0] };
  const a = S(h, { head: [2, 0, -14], hr: [-.02, 1.77, .03], er: [-1, .1, -.2], pr: [0, -1, 0], dr: [1, -.1, 0], cr: .22 });
  add('nackseit', 6, [[0, a], [2, { ...a, head: [2, 0, -24], hr: [-.055, 1.755, .03] }], [4, { ...a, head: [2, 0, -24], hr: [-.055, 1.755, .03] }]], { az: 12, look: [0, 1.32, 0], wide: 1.3, tall: 1.55, el: .25 });
}
{ // Schulterblattheben in Bauchlage: aus dem W ins Y
  const h = { hip: [0, .18, -.05], pel: [91, 0, 0], ul: [0, -1, .1], tl: [0, -.12, -1], kl: [0, -1, 0], fl: [.10, .12, -.91], cl: .1 };
  const a = S({ ...h, sp: [-8, 0, 0], head: [-8, 0, 0], hl: [.42, .20, .52], el: [1, .2, -1], pl: [0, -1, 0] }), b = S({ ...h, sp: [-12, 0, 0], head: [-6, 0, 0], hl: [.40, .34, .84], el: [1, .2, 0], pl: [-.6, -1, 0] });
  add('yheben', 3.6, [[0, a], [1.3, b], [1.9, b], [3.1, a]], { az: 58, ...low });
}
{ // Seitheben, auf dem Band stehend
  const h = { hip: [0, .925, 0], fl: [.13, .084, 0], kl: [.2, 0, 1], cl: .95 };
  const a = S({ ...h, hl: [.28, .87, .04], el: [.5, 0, -1], pl: [-1, 0, 0] }), b = S({ ...h, hl: [.71, 1.36, .12], el: [.2, -.6, -1], pl: [0, -1, .1] });
  add('seitheb', 3, [[0, a], [1.1, b], [1.4, b], [2.7, a]], { az: 22, ...stand, wide: 1.8, way: 'seitheb', prop: 'bandfoot' });
}
/* ---------- Schwerere Varianten ---------- */
{ // Enger Liegestütz
  const h = { ...stuetz, hl: [.11, .072, .33], el: [.35, 0, -1], dl: [-.25, 0, 1] };
  const a = S({ ...h, hip: [0, .41, -.07], pel: [73, 0, 0], head: [-10, 0, 0] }), b = S({ ...h, hip: [0, .235, -.04], pel: [86, 0, 0], head: [-12, 0, 0] });
  add('liegeeng', 2.8, [[0, a], [1.2, b], [1.35, b], [2.4, a]], { az: 58, ...low });
}
{ // Liegestütz mit den Füßen auf dem Stuhl
  const h = { ...stuetz, fl: [.07, .62, -.88] };
  const a = S({ ...h, hip: [0, .60, -.05], pel: [87, 0, 0], head: [-14, 0, 0], hl: [.27, .072, .42] }), b = S({ ...h, hip: [0, .42, -.03], pel: [101, 0, 0], head: [-16, 0, 0], hl: [.27, .072, .42] });
  add('liegeerh', 2.8, [[0, a], [1.2, b], [1.35, b], [2.4, a]], { az: 62, ...low, look: [0, .42, -.15], wide: 2.1, tall: 1.5, mat: null, prop: 'chair', pz: -.95 });
}
{ // Schultertippen im Liegestütz
  const h = S({ ...stuetz, hip: [0, .41, -.07], pel: [73, 0, 0], head: [-10, 0, 0], fl: [.20, .17, -.88], hl: [.22, .072, .37] });
  const t = P({ ...h, hip: [-.03, .415, -.07], hl: [-.085, .485, .35], el: [.6, -.6, .6], pl: [-.4, .8, 0], dl: [-1, .2, 0], cl: .2 });
  add('tap', 2.6, [[0, h], [.45, t], [.75, t], [1.3, h], [1.75, mirror(t)], [2.05, mirror(t)]], { az: 48, ...low });
}
{ // Kniebeuge mit einem Fuß auf dem Stuhl, linkes Bein arbeitet
  const h = { ...hips, fl: [.09, .084, .30], fr: [-.09, .505, -.60], tl: [.08, 0, 1], tr: [0, -.15, -1], ur: [0, -1, .15], kl: [.12, 0, 1], kr: [-.1, -.6, 1] };
  const a = P({ ...S(h), fr: h.fr, tr: h.tr, ur: h.ur, kr: h.kr, hip: [0, .86, -.02], pel: [6, 0, 0] }), dn = -.30;
  const b = P({ ...a, hip: [0, .56, -.10], pel: [16, 0, 0], head: [-8, 0, 0], hl: [.215, .99 + dn, .02], hr: [-.215, .99 + dn, .02] });
  add('bul', 3, [[0, a], [1.2, b], [1.4, b], [2.5, a]], { az: 60, look: [0, .86, -.1], wide: 1.6, tall: 2.05, prop: 'chair', pz: -.72 });
}
EX.bulli = EX.bul; other('bulre', 'bul');
/* ---------- Rücken und Schultern ---------- */
{ // Vorgebeugtes Rudern, auf dem Band stehend
  const h = { hip: [0, .80, -.25], pel: [66, 0, 0], sp: [-6, 0, 0], head: [-36, 0, 0], fl: [.13, .084, 0], kl: [.2, 0, 1], tl: [.12, 0, 1], pl: [-1, 0, 0], cl: .95 };
  const a = S({ ...h, hl: [.27, .50, .14], el: [.5, 0, -1] }), b = S({ ...h, pel: [64, 0, 0], sp: [-10, 0, 0], hl: [.27, .80, -.04], el: [.3, .6, -1], dl: [0, -.35, 1] });
  add('vorrud', 3, [[0, a], [1, b], [1.35, b], [2.6, a]], { az: 62, look: [0, .72, .02], wide: 1.5, tall: 1.9, way: 'vorrud', prop: 'bandfoot' });
}
{ // Kreuzheben mit Band: Hüfte weit nach hinten, Rücken gerade
  const h = { fl: [.13, .084, 0], kl: [.15, 0, 1], tl: [.1, 0, 1], pl: [0, 0, -1], cl: .95, el: [1, 0, -.6] };
  const a = S({ ...h, hip: [0, .935, .01], pel: [-2, 0, 0], hl: [.23, .90, .11] }), b = S({ ...h, hip: [0, .84, -.31], pel: [76, 0, 0], sp: [-6, 0, 0], head: [-36, 0, 0], hl: [.19, .49, .10] });
  add('kreuz', 3.6, [[0, a], [1.5, b], [1.7, b], [2.8, a]], { az: 66, look: [0, .86, -.02], wide: 1.5, tall: 2.05, way: 'kreuz', prop: 'bandfoot' });
}
{ // Schulterdrücken mit Band
  const h = { hip: [0, .925, 0], fl: [.13, .084, 0], kl: [.2, 0, 1], cl: .95, pl: [0, 0, 1], dl: [0, 1, 0] };
  const a = S({ ...h, hl: [.31, 1.46, .13], el: [.4, -1, .1] }), b = S({ ...h, hl: [.20, 1.96, .04], el: [1, -.2, .1] });
  add('drueck', 3, [[0, a], [1.1, b], [1.3, b], [2.6, a]], { az: 32, look: [0, 1.04, 0], wide: 1.6, tall: 2.4, way: 'drueck', prop: 'bandfoot' });
}
{ // Pike-Liegestütz: Hüfte hoch, Kopf zwischen die Hände
  const h = { ...palms, ...tip, fl: [.12, .19, -.50], hl: [.26, .072, .40], el: [.8, .2, -.4], bl: 58 };
  const a = S({ ...h, hip: [0, .95, -.20], pel: [134, 0, 0], head: [4, 0, 0] }), b = S({ ...h, hip: [0, .90, -.07], pel: [154, 0, 0], head: [-16, 0, 0] });
  add('pike', 3, [[0, a], [1.3, b], [1.5, b], [2.6, a]], { az: 66, look: [0, .48, -.05], wide: 1.8, tall: 1.6, el: .7, mat: MAT });
}

// Stelle der Bewegung (0 bis 1), die das Übungsbild zeigt
// Bilder dieser Ausdauerübungen entstehen im orangen Licht
export const HOT = ['hampel', 'knielauf', 'burpee', 'berg', 'boxen', 'sprung', 'jubel'];
export const STILL = {hampel:.5,knie:.45,liege:.44,ausfall:.25,crunch:.45,stufe:.12,dips:.45,liegerot:.382,burpee:.3,bruecke:.45,superman:.45,rad:0,beinheben:.44,seitaus:.25,boxen:.16,vier:.26,waden:.42,sprung:.34,armkreis:.2,beuge:.5,katze:.1,kobra:.45,seitbeuge:.28,hueft:.4,klimm:.44,negativ:.2,hangknie:.4,dreher:.52,haengen:0,rudern:.4,kopf:.5,nackseit:.5,yheben:.45,seitheb:.42,liegeeng:.45,liegeerh:.45,tap:.23,bul:.45,bulli:.45,bulre:.45,vorrud:.4,kreuz:.44,drueck:.4,pike:.45,bandzieh:.42,einbein:.45,einli:.45,einre:.45,deadbug:.28,rplank:0};
{ // Levelaufstieg: Langhantel von den Schultern über den Kopf, oben stehen bleiben
  const h = { hip: [0, .925, 0], fl: [.17, .084, 0], kl: [.25, 0, 1], tl: [.25, 0, 1], cl: .97, cr: .97, pl: [0, 0, 1], dl: [0, 1, 0] };
  const a = S({ ...h, hl: [.30, 1.40, .17], el: [.35, -1, .25] }), d = S({ ...h, hip: [0, .84, -.01], pel: [4, 0, 0], hl: [.30, 1.31, .17], el: [.35, -1, .25] }), b = S({ ...h, hip: [0, .935, 0], head: [-6, 0, 0], hl: [.32, 1.93, .02], el: [1, -.2, .1] }), b2 = S({ ...h, hip: [0, .93, 0], head: [-6, 0, 0], hl: [.32, 1.915, .03], el: [1, -.2, .1] });
  add('hantel', 6, [[0, a], [1.9, a], [2.25, d], [2.75, b], [3.4, b2], [4, b], [4.6, b2], [5.5, a]], { az: 12, look: [0, 1.12, 0], wide: 1.75, tall: 2.5, prop: 'hantel' });
}
{ // Jubel nach dem Training: Fäuste hoch, kleiner Sprung
  const a = S({ hip: [0, .93, 0], fl: [.15, .084, 0], kl: [.2, 0, 1], tl: [.2, 0, 1], hl: [.27, 1.30, .22], el: [.8, -1, -.2], pl: [-1, 0, 0], ...fist });
  const d = S({ hip: [0, .84, -.05], pel: [10, 0, 0], head: [-8, 0, 0], fl: [.15, .084, 0], kl: [.25, 0, 1], tl: [.2, 0, 1], hl: [.26, 1.14, .20], el: [.8, -1, -.4], pl: [-1, 0, 0], ...fist });
  const j = S({ hip: [0, 1.06, 0], head: [-10, 0, 0], fl: [.17, .21, -.04], kl: [.25, 0, 1], tl: [.2, -.7, 1], ul: [0, 1, .6], hl: [.34, 2.03, .05], el: [1, 0, -.3], pl: [-.25, 0, 1], dl: [-.12, 1, 0], ...fist });
  const o = S({ hip: [0, .925, 0], head: [-8, 0, 0], fl: [.17, .084, 0], kl: [.25, 0, 1], tl: [.2, 0, 1], hl: [.36, 1.86, .06], el: [1, 0, -.3], pl: [-.25, 0, 1], dl: [-.12, 1, 0], ...fist });
  const o2 = { ...o, hl: [.31, 1.78, .10], hr: [-.31, 1.78, .10], hip: [0, .90, 0] };
  add('jubel', 3.2, [[0, a], [.3, d], [.58, j], [.86, o], [1.25, o2], [1.55, o], [1.85, o2], [2.15, o], [2.7, a]], { az: 14, look: [0, 1.08, 0], wide: 1.5, tall: 2.45 });
}
