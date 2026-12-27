// Stufen: jede schwerere Ausführung als eigene Bewegung, abgeleitet aus der Grundform. Name: übung_1 (Stufe 2) bis übung_3 (Stufe 4).
// cue: [von, bis, Text] zeigt die App während dieser Sekunden an. side: Die App wechselt nach der Hälfte die Körperseite.
import { EX, STILL, HOT, sym } from './moves.js';
import { mirror } from './trainer.js';
export { EX, STILL, HOT };
const keys = id => EX[id].keys, pose = (id, i) => keys(id)[i][1];
// Neue Bewegung mit Einstellungen der Grundform; still = Zeitpunkt für das Übungsbild
const step = (id, n, k, len, still, o = {}) => { EX[`${id}_${n}`] = { ...EX[id], keys: k, len, cue: null, ...o }; STILL[`${id}_${n}`] = still / len; if (HOT.includes(id)) HOT.push(`${id}_${n}`); };
const both = o => sym(o), mod = (id, f) => keys(id).map(([t, p], i) => [t, { ...p, ...f(p, i) }]);
// Verlängert die Haltephasen, die an den Schlüsseln ab `at` beginnen, um s Sekunden
function hold(id, n, at, s, o = {}, k = keys(id)) {
  let add = 0; const cue = [], out = k.map(([t, p], i) => { const r = [t + add, p]; if (at.includes(i)) { cue.push([t + add, k[i + 1][0] + add + s, o.word || 'Halten']); add += s; } return r; });
  step(id, n, out, (o.len || EX[id].len) + add, cue[0][0] + .3, { cue, ...o });
}
const scale = (id, n, len, still, o = {}, k = keys(id)) => step(id, n, k.map(([t, p]) => [t / EX[id].len * len, p]), len, still * len, o);
const tail = { tail: .17 }, dbl = { dbl: true };

/* ---- Drücken ---- */
hold('liege', 1, [1], 1.85);
{ const [, lo] = keys('liege')[1], up = pose('liege', 0), floor = { ...lo, hip: [0, .185, -.03], pel: [89, 0, 0] }, lift = { ...floor, ...both({ hl: [.29, .16, .36], el: [.6, .8, -.6], pl: [0, -1, 0] }) };
  step('liege', 2, [[0, up], [1.2, floor], [1.5, floor], [1.85, lift], [2.3, lift], [2.65, floor], [3.7, up]], 4.1, 2, { cue: [[1.75, 2.45, 'Hände lösen']] });
  const f = both({ fl: [.07, .39, -.89], hl: [.27, .072, .39] });
  step('liege', 3, [[0, { ...up, ...f, hip: [0, .505, -.06], pel: [80, 0, 0], head: [-12, 0, 0] }], [1.2, { ...lo, ...f, hip: [0, .32, -.035], pel: [94, 0, 0], head: [-14, 0, 0] }], [1.35, { ...lo, ...f, hip: [0, .32, -.035], pel: [94, 0, 0], head: [-14, 0, 0] }], [2.3, { ...up, ...f, hip: [0, .505, -.06], pel: [80, 0, 0], head: [-12, 0, 0] }]], 2.7, 1.25, { prop: 'step', top: .22, pz: -.98, mat: null, wide: 2.1 }); }
hold('liegeeng', 1, [1], 1.8);
{ const k = mod('liegeeng', () => both({ hl: [.062, .072, .31], dl: [-.5, 0, 1], el: [.7, 0, -.8] })); step('liegeeng', 2, k, 2.8, 1.25, { az: 40 });
  const one = up => ({ fr: [-.07, up ? .36 : .33, -.90], br: 0 }); step('liegeeng', 3, mod('liegeeng', (p, i) => one(i % 3 == 0)), 2.8, 1.25, { side: 1, az: -58 }); }
hold('liegeerh', 1, [1], 1.8);
step('liegeerh', 2, mod('liegeerh', (p, i) => ({ fr: [-.07, i % 3 == 0 ? .84 : .82, -.86], br: 0 })), 2.8, 1.25, { side: 1, az: -62 });
hold('liegerot', 1, [4, 10], 1.75);
{ const lift = p => p.hl[1] > .8 ? { fl: [.10, .52, -.80] } : p.hr[1] > .8 ? { fr: [-.10, .52, -.80] } : {}; step('liegerot', 2, mod('liegerot', lift), 7.2, 2.75, { cue: [[2.4, 3.1, 'Fuß heben'], [6, 6.7, 'Fuß heben']] }); }
hold('pike', 1, [1], 1.8);
{ const f = both({ fl: [.12, .19, -.30] }), a = { ...pose('pike', 0), ...f, hip: [0, 1.0, -.09], pel: [146, 0, 0] }, b = { ...pose('pike', 1), ...f, hip: [0, .93, .04], pel: [164, 0, 0] };
  step('pike', 2, [[0, a], [1.3, b], [1.5, b], [2.6, a]], 3, 1.4);
  const h = both({ fl: [.12, .63, -.58] }), c = { ...a, ...h, hip: [0, 1.04, .12], pel: [160, 0, 0] }, d = { ...b, ...h, hip: [0, .90, .19], pel: [172, 0, 0] };
  step('pike', 3, [[0, c], [1.3, d], [1.5, d], [2.6, c]], 3, 1.4, { prop: 'chair', pz: -.68, look: [0, .6, -.1], tall: 1.75, wide: 2, mat: null }); }
step('drueck', 1, keys('drueck'), 3, 1.2, tail); hold('drueck', 2, [1], 1.8); step('drueck', 3, keys('drueck'), 3, 1.2, dbl);

/* ---- Ziehen ---- */
step('rudern', 1, mod('rudern', () => ({})), 3, 1.2, tail); hold('rudern', 2, [1], 1.6); step('rudern', 3, keys('rudern'), 3, 1.2, dbl);
step('vorrud', 1, keys('vorrud'), 3, 1.2, tail); hold('vorrud', 2, [1], 1.65); step('vorrud', 3, keys('vorrud'), 3, 1.2, dbl);
step('bandzieh', 1, mod('bandzieh', (p, i) => i % 3 == 0 ? both({ hl: [.075, 1.36, .50] }) : {}), 2.8, 1.2, { tail: .15 }); hold('bandzieh', 2, [1], 1.65); step('bandzieh', 3, keys('bandzieh'), 2.8, 1.2, dbl);
step('kreuz', 1, keys('kreuz'), 3.6, 1.6, tail); step('kreuz', 2, mod('kreuz', (p, i) => ({ hip: [0, p.hip[1] - .03, p.hip[2]], ...both({ fl: [.30, .084, 0], kl: [.4, 0, 1], tl: [.3, 0, 1] }) })), 3.6, 1.6, { az: 40 }); step('kreuz', 3, keys('kreuz'), 3.6, 1.6, dbl);
hold('seitheb', 1, [1], 1.7); step('seitheb', 2, keys('seitheb'), 3, 1.2, tail);
hold('yheben', 1, [1], 2.4); step('yheben', 2, mod('yheben', () => ({ cl: .8, cr: .8 })), 3.6, 1.6, { prop: 'bottles' });
hold('klimm', 1, [2], 1.7);
step('klimm', 2, [[0, pose('klimm', 0)], [.3, pose('klimm', 1)], [1.6, pose('klimm', 2)], [1.9, pose('klimm', 3)], [5, pose('klimm', 4)]], 5.3, 1.8, { cue: [[1.9, 5, 'Langsam ablassen']] });
for (const [n, s] of [[1, 5], [2, 8]]) step('negativ', n, keys('negativ').map(([t, p]) => [t <= 1.4 ? t : t + s - 3.8, p]), 6.4 + s - 3.8, 1.2, { cue: [[1.4, 1.4 + s, 'Langsam ablassen']] });

/* ---- Beine ---- */
const shoulder = (y, z) => both({ hl: [.20, y, z], el: [.5, -1, .25], pl: [-.2, .2, -1], dl: [-.1, 1, 0], cl: .95 });
hold('knie', 1, [1], 1.75);
{ const [a, b] = [pose('knie', 0), pose('knie', 1)], m = { ...b, hip: [0, .67, -.18], pel: [28, 0, 0], sp: [-4, 0, 0], head: [-16, 0, 0], hl: [.17, 1.21, .58], hr: [-.17, 1.21, .58] };
  step('knie', 2, [[0, a], [1.2, b], [1.35, b], [2.0, m], [2.65, b], [2.8, b], [3.9, a]], 4.2, 2, { cue: [[1.4, 2.7, 'Halb hoch, wieder tief']] });
  step('knie', 3, [[0, { ...a, ...shoulder(1.38, .15) }], [1.25, { ...b, ...shoulder(.90, .12) }], [1.5, { ...b, ...shoulder(.90, .12) }], [2.6, { ...a, ...shoulder(1.38, .15) }]], 3, 1.4, { prop: 'bandfoot' }); }
hold('ausfall', 1, [2, 7], 1.8);
{ const k = keys('ausfall'), b = pose('ausfall', 2), h = pose('ausfall', 1), a = pose('ausfall', 0), m = { ...b, hip: [0, .66, .02], hl: [.15, .99, .27], hr: [-.15, .99, .27] }, half = [[0, a], [.45, h], [1.0, b], [1.1, b], [1.6, m], [2.1, b], [2.2, b], [2.75, h]];
  step('ausfall', 2, [...half, ...half.map(([t, p]) => [t + 3.2, mirror(p)])], 6.4, 1.6, { cue: [[1.15, 2.1, 'Halb hoch, wieder tief'], [4.35, 5.3, 'Halb hoch, wieder tief']] });
  const u = { ...b, hip: [0, .79, .01], pel: [3, 0, 0], ...shoulder(1.23, .16) }, d = { ...b, ...shoulder(.95, .17) };
  step('ausfall', 3, [[0, u], [1.2, d], [1.4, d], [2.4, u]], 2.8, 1.3, { prop: 'bandfront', side: 1 }); }
hold('bul', 1, [1], 1.8);
{ const [a, b] = [pose('bul', 0), pose('bul', 1)], m = { ...b, hip: [0, .69, -.06], pel: [12, 0, 0], hl: [.215, .82, .01], hr: [-.215, .82, .01] };
  step('bul', 2, [[0, a], [1.2, b], [1.35, b], [1.9, m], [2.45, b], [2.6, b], [3.7, a]], 4.1, 1.9, { cue: [[1.4, 2.5, 'Halb hoch, wieder tief']] });
  step('bul', 3, [[0, { ...a, ...shoulder(1.30, .20) }], [1.2, { ...b, ...shoulder(.99, .19) }], [1.4, { ...b, ...shoulder(.99, .19) }], [2.5, { ...a, ...shoulder(1.30, .20) }]], 3, 1.3, { prop2: 'bandfront' }); }
{ const half = keys('stufe').slice(0, 9), twice = (h, L) => [...h, ...h.map(([t, p]) => [t + L, mirror(p)])];
  const top = { ...half[4][1], fr: [-.10, .96, .77], kr: [-.1, .3, 1], tr: [0, -.25, 1], hl: [.25, 1.62, .78], hr: [-.25, 1.40, .30] };
  step('stufe', 1, twice(half.map(([t, p], i) => [t + (i > 4 ? .45 : 0), i == 4 || i == 5 ? top : p]), 3.55), 7.1, 1.6, { tall: 2.45, cue: [[1.4, 2.1, 'Knie hoch'], [4.95, 5.65, 'Knie hoch']] });
  const f = 2.6, L = 5.2; step('stufe', 2, twice(half.map(([t, p]) => [t > 1.65 ? 1.65 + (t - 1.65) * f : t, p]), L), 2 * L, 3.2, { cue: [[1.65, 4.65, 'Langsam senken'], [1.65 + L, 4.65 + L, 'Langsam senken']] });
  step('stufe', 3, twice(half.map(([t, p], i) => [t + (i > 1 ? .2 : 0), i == 1 ? { ...p, tr: [0, .45, 1], ur: [0, 1, -.45], fr: [-.11, .10, -.02] } : i == 2 ? { ...p, fr: [-.11, .16, 0], tr: [0, .4, 1], ur: [0, 1, -.4], br: 0 } : p]), 3.3), 6.6, .5, { cue: [[.25, 1.0, 'Nur das vordere Bein drückt'], [3.55, 4.3, 'Nur das vordere Bein drückt']] }); }
hold('bruecke', 1, [1], 1.5);
step('bruecke', 2, mod('bruecke', (p, i) => ({ ...both({ fl: [.13, .084, .60], tl: [.08, .1, 1] }), ...(i % 3 ? { hip: [0, .345, .045], pel: [-114, 0, 0] } : {}) })), 3, 1.3);
{ const heel = { tl: [.05, 1, .35], ul: [0, .35, -1], kl: [.05, 1, 0] }; step('bruecke', 3, mod('bruecke', (p, i) => ({ ...both({ ...heel, fl: [.12, .50, .60] }), ...(i % 3 ? { hip: [0, .40, .06], pel: [-120, 0, 0] } : {}) })), 3, 1.3, { prop: 'chair', pz: .74, look: [0, .34, .1], wide: 2.1 }); }
hold('einbein', 1, [1], 1.5);
step('einbein', 2, mod('einbein', (p, i) => ({ fl: [.09, .084, .60], ...(i % 3 ? { hip: [0, .34, .045], pel: [-113, 0, 0], fr: [-.09, .74, .75] } : {}) })), 3, 1.3);
step('einbein', 3, mod('einbein', (p, i) => ({ fl: [.08, .50, .60], tl: [.05, 1, .35], ul: [0, .35, -1], kl: [.05, 1, 0], ...(i % 3 ? { hip: [0, .39, .06], pel: [-119, 0, 0], fr: [-.09, 1.02, .62] } : { fr: [-.09, .80, .53] }) })), 3, 1.3, { prop: 'chair', pz: .74, look: [0, .42, .1], wide: 2.1, tall: 1.5 });
hold('waden', 1, [1], 1.6);
step('waden', 2, mod('waden', (p, i) => ({ hip: [.045, p.hip[1], p.hip[2]], fl: [.04, p.fl[1], p.fl[2]], fr: [-.10, i % 3 ? .43 : .35, -.26], kr: [0, 0, 1], tr: [0, -.9, -.35], ur: [0, -.35, .9], br: 0 })), 2.6, 1.1, { side: 1 });
scale('knielauf', 1, .95, 0, {}, mod('knielauf', (p, i) => i == 0 ? { fl: [.10, .74, .34], pel: [-5, 6, 0] } : i == 2 ? { fr: [-.10, .74, .34], pel: [-5, -6, 0] } : {}));
scale('knielauf', 2, .62, 0, {}, mod('knielauf', (p, i) => i == 0 ? { hl: [.27, 1.0, -.25], hr: [-.18, 1.42, .33] } : i == 2 ? { hr: [-.27, 1.0, -.25], hl: [.18, 1.42, .33] } : {}));
{ const deep = p => ({ hip: [0, .40, -.27], pel: [44, 0, 0], sp: [-4, 0, 0], head: [-30, 0, 0], hl: [.12, .88, .34], hr: [-.12, .88, .34] }), k = mod('sprung', (p, i) => i < 2 ? deep(p) : {});
  step('sprung', 1, k.map(([t, p], i) => [t + (i > 1 ? .15 : 0), p]), 2.3, .1); const s = 1.4; step('sprung', 2, keys('sprung').map(([t, p], i) => [t + (i ? s : 0), p]), 2 + s, .5, { cue: [[0, .2 + s, 'Unten halten']] }); }

/* ---- Rücken und Rumpf ---- */
hold('superman', 1, [1], 2.5);
{ const [a, b] = [pose('superman', 0), pose('superman', 1)], w = { ...b, ...both({ hl: [.76, .44, .44], el: [.2, 1, -.4], pl: [0, -1, 0], dl: [1, 0, .1] }) }; step('superman', 2, [[0, a], [1.1, b], [2.1, w], [2.3, w], [3.3, b], [4.4, a]], 4.8, 2.2, { cue: [[1.1, 3.3, 'Arme zur Seite und zurück']] }); }
{ const a = pose('rplank', 0); step('rplank', 1, [[0, { ...a, hip: [0, .36, 0], pel: [-63, 0, 0] }], [1.3, { ...a, hip: [0, .455, .01], pel: [-70, 0, 0] }], [1.9, { ...a, hip: [0, .455, .01], pel: [-70, 0, 0] }]], 3.2, 1.6, { cue: [[1.1, 1.95, 'Höher drücken']] });
  const l = { ...a, fr: [-.08, .52, .84], tr: [0, 1, .45] }; step('rplank', 2, [[0, l], [1.9, { ...l, hip: [0, .409, 0], fr: [-.08, .54, .84] }]], 3.8, 1, { side: 1, az: -66 }); }
{ const a = pose('plank', 0); step('plank', 1, [[0, { ...a, cl: .5, cr: .5 }], [.7, { ...a, hip: [0, .285, -.05], pel: [90, 0, 0], sp: [3, 0, 0], cl: .95, cr: .95 }], [2.4, { ...a, hip: [0, .287, -.05], pel: [90, 0, 0], sp: [3, 0, 0], cl: .95, cr: .95 }]], 3.2, 1.5, { cue: [[.6, 2.5, 'Alles anspannen']] });
  const w = { ...a, ...both({ hl: [.17, .085, .76], el: [.3, -1, .25] }), hip: [0, .25, -.06], pel: [86, 0, 0], sp: [-4, 0, 0] }; step('plank', 2, [[0, w], [1.9, { ...w, hip: [0, .257, -.06], sp: [-2, 0, 0] }]], 3.8, 1);
  const l = { ...a, fr: [-.07, .36, -.90], br: 0 }; step('plank', 3, [[0, l], [1.9, { ...l, hip: [0, .272, -.05], fr: [-.07, .38, -.90] }]], 3.8, 1, { side: 1, az: -58 }); }
{ const a = pose('seit', 0); step('seit', 1, [[0, { ...a, fl: [.02, .56, -.80] }], [1.9, { ...a, hip: [0, .397, -.05], fl: [.02, .60, -.78] }]], 3.8, 1, { cue: null });
  const lo = { ...a, hip: [0, .255, -.03], pel: [62, 0, 0], sp: [0, 0, 0] }; step('seit', 2, [[0, a], [1.2, lo], [1.4, lo], [2.6, a]], 3.2, 1.3); }
hold('deadbug', 1, [1, 4], 1.6);
{ const c = pose('deadbug', 0), b = { ...c, ...both({ fl: [.09, .20, .87], tl: [0, .65, 1], ul: [0, 1, -.65] }) }; step('deadbug', 2, [[0, c], [1.3, b], [1.7, b], [2.9, c]], 3.4, 1.5); }
{ const k = keys('beinheben'), a = pose('beinheben', 0), s = 2; step('beinheben', 1, [[0, a], ...[[0, a], ...k.slice(1, 5)].map(([t, p]) => [t + s, p])], 3.6 + s, 1, { cue: [[0, s, 'Halten']] });
  const b = pose('beinheben', 2), u = { ...b, hip: [0, .27, -.07], pel: [-122, 0, 0], sp: [27, 0, 0], ...both({ fl: [.07, 1.12, -.02], kl: [0, .1, -1] }) }; step('beinheben', 2, [[0, a], [.8, k[1][1]], [1.4, b], [1.9, u], [2.15, u], [2.6, b], [3.3, k[4][1]], [4.2, a]], 4.4, 2, { cue: [[1.5, 2.4, 'Hüfte hoch']], tall: 1.6 }); }
hold('vier', 1, [1, 4], 1.4);
{ const b = pose('vier', 1), t = { ...b, sp: [16, 0, 0], head: [10, 0, 0], hl: [.12, .27, .16], dl: [0, -.3, -1], el: [1, .2, .3], fr: [-.10, .27, -.33], kr: [0, -.5, 1], tr: [0, -.2, -1], ur: [0, -1, .2] }; step('vier', 2, [[0, b], [.4, b], [1.5, t], [1.7, t], [2.7, b]], 3, .2, { side: 1, cue: [[1.2, 2, 'Nicht absetzen']] }); }
step('tap', 1, mod('tap', p => both({ fl: [.06, .17, -.90] })), 2.6, .6); hold('tap', 2, [1, 4], 1.7);

/* ---- Ausdauer ---- */
scale('berg', 1, .72, 0);
{ const k = mod('berg', (p, i) => i == 0 ? { fl: [-.05, .27, -.12], kl: [-.75, -.5, 1], pel: [74, -10, 0], hip: [0, .45, -.07] } : i == 2 ? { fr: [.05, .27, -.12], kr: [.75, -.5, 1], pel: [74, 10, 0], hip: [0, .45, -.07] } : {}); scale('berg', 2, 1.7, 0, { az: 44 }, k); }
{ const k = keys('burpee'), p = pose('burpee', 4), d = { ...p, hip: [0, .215, .0], pel: [87, 0, 0], head: [-12, 0, 0] }, out = [...k.slice(0, 5), [1.75, d], [1.9, d], ...k.slice(5).map(([t, q]) => [t + 1.15, q])]; step('burpee', 1, out, 4.75, 1.8, { cue: [[1.3, 2.4, 'Liegestütz']] });
  step('burpee', 2, mod('burpee', (q, i) => i == 9 ? { hip: [0, 1.24, 0], pel: [14, 0, 0], ...both({ fl: [.12, .80, .12], kl: [.25, .4, 1], hl: [.24, 1.16, .42], el: [.6, -.6, -1], pl: [-.3, -1, 0] }) } : {}), 3.6, 2.45); }

// Übungen mit fester Körperseite nehmen die Stufen ihrer Grundübung, bei Bedarf gespiegelt
const flip = (n, id) => { for (const i of [1, 2, 3]) if (EX[`${id}_${i}`]) { const e = EX[`${id}_${i}`]; EX[`${n}_${i}`] = { ...e, keys: e.keys.map(([t, p]) => [t, mirror(p)]), az: -e.az }; STILL[`${n}_${i}`] = STILL[`${id}_${i}`]; } };
const same = (n, id) => { for (const i of [1, 2, 3]) if (EX[`${id}_${i}`]) { EX[`${n}_${i}`] = EX[`${id}_${i}`]; STILL[`${n}_${i}`] = STILL[`${id}_${i}`]; } };
same('seitre', 'seit'); flip('seitli', 'seit'); same('einli', 'einbein'); flip('einre', 'einbein'); same('bulli', 'bul'); flip('bulre', 'bul');
