// Bühne: dunkles Studio, Licht, Kamera und Abspielen einer Übung. Mit dem Finger seitlich ziehen dreht die Ansicht.
import { T, P, loadTrainer, clip, mirror, steady } from './trainer.js';
import { EX } from './steps.js';
import { band } from './band.js';
import { hantel } from './hantel.js';
import { muscles } from './muscles.js';
import { dress, tidy } from './dress.js';
import { living, breathOf, blinkOf, contacts } from './life.js';

const std = (color, roughness = .8, o = {}) => new T.MeshStandardMaterial({ color, roughness, ...o });
const box = (w, h, d, x, y, z, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };

export function lights(scene, renderer) {
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .3;
  const k = new T.DirectionalLight('#fff4e8', 3.0); k.position.set(1.9, 3.8, 2.6); k.castShadow = true; k.shadow.mapSize.set(2048, 2048);
  Object.assign(k.shadow.camera, { left: -1.8, right: 1.8, top: 2.3, bottom: -1.5, near: .5, far: 9 }); k.shadow.radius = 4; k.shadow.bias = -.0004; k.shadow.normalBias = .012; scene.add(k); const rims = [];
  for (const [c, i, x, y, z] of [['#eef0ff', 1.7, -2.6, 1.7, -2.6], ['#ffd9c8', 1.0, 2.8, 1.3, -2.2]]) { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); rims.push(l); } return rims;
}
export function propsFor(e, fem) {
  const g = new T.Group(), kind = [e.prop, e.prop2].find(p => p?.startsWith('band')), wood = std('#3a3c41', .55), steel = std('#c9ced8', .35, { metalness: .8 });
  if (e.prop?.startsWith('bar')) { // Klimmzugstange
    const b = new T.Mesh(new T.CylinderGeometry(.017, .017, 1.5, 20), steel); b.rotation.z = Math.PI / 2; b.position.y = 2.3; b.castShadow = true; g.add(b);
    const p = std('#2b2d31', .5); for (const x of [-.75, .75]) { g.add(box(.07, 2.36, .07, x, 1.18, 0, p)); g.add(box(.07, .05, .9, x, .025, 0, p)); } }
  if (e.prop?.endsWith('chair')) { // stabiler Hocker, Sitzfläche 44 cm hoch
    g.add(box(.52, .04, .42, 0, .42, e.pz, wood)); for (const x of [-.22, .22]) for (const z of [-.17, .17]) g.add(box(.035, .40, .035, x, .20, e.pz + z, steel));
    for (const x of [-.22, .22]) g.add(box(.025, .025, .34, x, .12, e.pz, steel)); }
  if (e.prop == 'step') g.add(box(.62, e.top, .34, 0, e.top / 2, e.pz, wood)); // niedrige Stufe
  // Fitnessband: bandhand nur zwischen den Händen, bandfoot unter beiden Füßen, bandfront unter dem vorderen Fuß, sonst um die Sohlen.
  // tail = Länge des freien Endes (kürzer gegriffen), dbl = doppelt genommen, way = Weg am Körper vorbei
  if (kind) { const b = band(e, kind, fem); g.add(b); g.userData.tick = b.userData.tick; g.userData.tint = b.userData.tint; }
  if (e.prop == 'bottles') { // kleine Wasserflaschen in den Händen
    const m = std('#8fb7d8', .25, { transparent: true, opacity: .85 }), cap = std('#ff5630', .5), one = () => { const b = new T.Group(), c = new T.Mesh(new T.CylinderGeometry(.026, .026, .15, 16), m), k = new T.Mesh(new T.CylinderGeometry(.012, .012, .03, 12), cap); k.position.y = .09; c.castShadow = true; b.add(c, k); g.add(b); return b; }, two = { l: one(), r: one() }, Y = new T.Vector3(0, 1, 0);
    g.userData.tick = rig => { for (const k of ['l', 'r']) { const v = n => rig.b[n + '_' + k].getWorldPosition(new T.Vector3()), a = v('index_01'), b = v('pinky_01'), c = v('middle_02'), h = v('middle_01'); two[k].position.copy(h).lerp(c, .6); two[k].quaternion.setFromUnitVectors(Y, a.sub(b).normalize()); } }; }
  if (e.prop == 'hantel') { const h = hantel(); g.add(h); g.userData.tick = h.userData.tick; g.userData.load = h.userData.load; }
  if (e.prop == 'wall') g.add(box(1.5, 2.3, .08, 0, 1.15, e.pz, std('#4a4d54', .85)));
  if (e.mat) { const [w, l, z] = e.mat, m = box(w, .012, l, 0, .0, z || 0, std('#33363c', .92)); m.position.y = .001; m.castShadow = false; g.add(m); }
  return g;
}
// Helligkeitsverlauf als Textur: f(u, v) liefert 0 bis 1, dazu feines Rauschen gegen Streifen
function shade(w, h, from, to, f) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) { const v = Math.max(0, Math.min(1, f(k / w, j / h))), n = (rnd() - .5) * 2; for (let q = 0; q < 3; q++) d.data[i + q] = from[q] + (to[q] - from[q]) * v + n; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Gummiboden: Platten von einem Meter mit Fugen und kleinen Sprenkeln
function rubber() {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = '#2c2c2f'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 2600; i++) { const v = rnd(); x.fillStyle = v < .5 ? '#232326' : v < .93 ? '#37373b' : '#6a6b72'; const r = 1 + rnd() * 2.2; x.fillRect(rnd() * n, rnd() * n, r, r * (.6 + rnd() * .8)); }
  x.fillStyle = '#161618'; x.fillRect(0, 0, n, 3); x.fillRect(0, 0, 3, n); x.fillStyle = '#3a3a3e'; x.fillRect(3, 3, n, 1.5); x.fillRect(3, 3, 1.5, n);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = 1000 /* RepeatWrapping */; t.repeat.set(18, 18); t.anisotropy = 4; return t;
}
// Graustufe als Deckkraft: f(u, v) liefert 0 bis 1
function fade(w, h, f) { const t = shade(w, h, [0, 0, 0], [255, 255, 255], f); t.colorSpace = '' /* keine Farbe, nur Werte */; return t; }
function studio() {
  const walls = [], g = new T.Group(), BG = [17, 18, 21], flat = (w, l, m, y) => { const p = new T.Mesh(new T.PlaneGeometry(w, l), m); p.rotation.x = -Math.PI / 2; p.position.y = y; return p; };
  const f = flat(18, 18, std('#d2d2d6', .86, { map: rubber() }), 0); f.receiveShadow = true; g.add(f);
  // Lichtkegel in der Mitte, nach außen wird der Boden dunkel
  const v = flat(18, 18, new T.MeshBasicMaterial({ color: '#0b0b0d', transparent: true, depthWrite: false, fog: false, alphaMap: fade(256, 256, (u, w) => .93 * smooth(.035, .27, Math.hypot(u - .5, w - .5))) }), .0008); v.renderOrder = 1; g.add(v);
  // Vier gleiche Wände aus Paneelen mit Lichtfläche, damit das Studio aus jedem Blickwinkel stimmt
  const glow = new T.MeshBasicMaterial({ fog: false, map: shade(1536, 224, BG, [96, 99, 107], (u, v) => { const k = Math.exp(-((u - .5) ** 2) / .05 - ((v - .8) ** 2) / .1), q = (u * 20) % 1; return k * (.86 + .14 * q) * (q < .035 ? .35 : 1); }) });
  const tube = new T.MeshBasicMaterial({ color: '#fff6ee', fog: false }), add = { transparent: true, depthWrite: false, fog: false, blending: 2 /* AdditiveBlending */ };
  const line = new T.MeshBasicMaterial({ color: '#fff6ee', ...add, opacity: .75 }), wash = new T.MeshBasicMaterial({ color: '#fff6ee', ...add, opacity: .2, alphaMap: fade(256, 128, (u, v) => (v ** 3) * Math.exp(-((u - .5) ** 2) / .07)) });
  const streak = new T.MeshBasicMaterial({ color: '#fff6ee', ...add, opacity: .3, alphaMap: fade(64, 256, (u, v) => Math.exp(-((u - .5) ** 2) / .012) * (1 - v) ** 1.6) });
  for (let i = 0; i < 4; i++) { const w = new T.Group(), p = new T.Mesh(new T.PlaneGeometry(12, 7), glow); p.position.set(0, 3.5, -6); w.add(p);
    for (const [x, h] of [[-2.05, 3.3], [-1.75, 2.7], [1.9, 3.3]]) { const b = new T.Mesh(new T.BoxGeometry(.035, h, .035), tube); b.position.set(x, h / 2 + .25, -5.9); w.add(b);
      const r = flat(.62, 3.4, streak, .0016); r.position.x = x; r.position.z = -4.2; r.renderOrder = 2; w.add(r); } // Spiegelung auf dem Boden
    const b = new T.Mesh(new T.PlaneGeometry(11.9, .018), line); b.position.set(0, .05, -5.94); w.add(b); // Lichtleiste am Boden
    const o = new T.Mesh(new T.PlaneGeometry(11.9, 1.1), wash); o.position.set(0, .55, -5.95); w.add(o);
    w.rotation.y = i * Math.PI / 2; g.add(w); walls.push([w, -Math.sin(i * Math.PI / 2), -Math.cos(i * Math.PI / 2)]); }
  Object.assign(g.userData, { walls, glow, tube, soft: [line, wash, streak] }); return g;
}
// Ruhiger Stand für die Muskelkarte
const BODY = { len: 4, az: 0, look: [0, .93, 0], el: .25, wide: 1.05, tall: 2.02, keys: [[0, P({ hl: [.36, .84, .06], hr: [-.36, .84, .06], fl: [.14, .084, 0], fr: [-.14, .084, 0] })], [2, P({ hl: [.36, .845, .06], hr: [-.36, .845, .06], fl: [.14, .084, 0], fr: [-.14, .084, 0], sp: [-1.5, 0, 0] })]] };
// Zwischen zwei Haltungen: Zahlen und Punkte gerade, Drehungen auf dem kürzesten Weg
const mix = (a, b, k) => { const o = { ...b }; for (const n in b) { const x = a[n], y = b[n]; if (x == null || y == null) continue; o[n] = Array.isArray(y) ? y.map((v, i) => x[i] + (v - x[i]) * k) : y.isQuaternion ? x.clone().slerp(y, k) : typeof y == 'number' ? x + (y - x) * k : y; } return o; };
const SOLID = /bar|chair|step|wall|hantel/; // feste Geräte, dort wird beim Wechsel abgeblendet
// Dehnübungen: ruhiger Atem, vier Sekunden ein, fünf aus. Die Anzeige und der Brustkorb laufen im selben Takt
const CALM = new Set(['kind', 'hund', 'hueft', 'nackseit']), IN = 4, OUT = 5, airOf = c => { const x = c % (IN + OUT), k = x < IN ? x / IN : 1 - (x - IN) / OUT; return k * k * (3 - 2 * k); };
const FILE = { m: 'male', w: 'female' };

export async function createStage(canvas, base, look) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  const s = new T.Scene(); s.background = new T.Color('#17181b'); s.fog = new T.Fog('#17181b', 7, 15); const rims = lights(s, r), room = studio(); s.add(room);
  const actor = new T.Group(), spots = contacts(), shared = { uOn: { value: 0 }, uBreath: { value: 0 }, uBlink: { value: 0 } }, bodies = {}; actor.add(spots); s.add(actor);
  // Figuren werden erst geladen, wenn man sie wählt
  const body = k => bodies[k] ||= (async () => { const [m, info, mask] = await Promise.all([loadTrainer(base + FILE[k] + '.glb'), fetch(base + 'info.json').then(q => q.json()), new T.TextureLoader().loadAsync(base + 'mask-' + FILE[k] + '.jpg')]); mask.flipY = false; m.info = info[k]; m.fem = k == 'w'; m.clothes = dress(m, mask, shared); m.muscle = muscles(m.root, m.clothes.parts, shared); return m; })().catch(q => { delete bodies[k]; throw q; });
  let me, root, rig, asked = 0;
  async function wear(o) { const l = tidy(o), n = ++asked, m = await body(l.sex); if (n != asked) return; if (m != me) { if (me) actor.remove(me.root, me.clothes.plait); me = m; ({ root, rig } = m); actor.add(root, m.clothes.plait); } if (m.clothes.set(l)) m.muscle.again(); m.clothes.plait.userData.reset(); m.muscle.show(heat); swap(); }
  let heat, swap = () => {}; await wear(look);
  // Stimmung: 0 neutral, 1 Übung läuft (Studio leuchtet orange), 2 Jubel (pulsiert). Wechselt weich
  let mood = 0, now = 0; const C = (a, b) => [new T.Color(a), new T.Color(b)], cTube = C('#fff6ee', '#ff6a3d'), cGlow = C('#ffffff', '#ffb59c'), cRim = C('#ffd9c8', '#ff5a2c');
  let rainbow = false; const hue = new T.Color(), paintLight = c => { hue.set(c); cTube[1].copy(hue); cGlow[1].copy(hue).lerp(new T.Color('#ffffff'), .5); cRim[1].copy(hue).multiplyScalar(.9); };
  const tint = dt => { if (rainbow) paintLight(`hsl(${Math.round(clock * 14) % 360}, 90%, 62%)`);  const to = mood == 2 ? .72 + .28 * Math.sin(clock * 6) : mood; now += (to - now) * Math.min(1, dt * (mood == 2 ? 9 : 2.6)); const u = room.userData; u.tube.color.lerpColors(...cTube, now); for (const m of u.soft) m.color.copy(u.tube.color); u.glow.color.lerpColors(...cGlow, now); rims[1].color.lerpColors(...cRim, now); rims[1].intensity = 1 + 2.2 * now; };
  const cam = new T.PerspectiveCamera(26, 1, .1, 40); let id = null, e, f, t = 0, props = null, drag = 0, W = 0, H = 0, flip = false, pad = 0, low = 0, az, spin = 0, px = null, life = 0, clock = 0, since = 9, soft = null, turned = 0, zoom = 0, near = 0, hold = null, wait = 0, sharp = 1, pose = null, view = null, blend = null, pace = 1;
  const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false; if (w != W || h != H) { W = w; H = h; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * sharp); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } return true; };
  // Bewegung vorbereiten, die geglättete Fassung bleibt je Figur im Speicher
  const calm = new Map(), smooth = (n, m) => { const k = n + m + me.fem, e = EX[n] || BODY; if (!calm.has(k)) calm.set(k, steady(rig, clip(m ? e.keys.map(([a, p]) => [a, mirror(p)]) : e.keys, e.len), e.len)); return calm.get(k); }, still = () => { f = smooth(id, flip); };
  // Ähneln sich zwei Haltungen, geht die Figur ohne Abblenden von einer Übung in die nächste über
  const near2 = (n, m) => { if (!pose) return false; const a = pose, b = smooth(n, m)(0), g = (EX[n] || BODY), d = k => Math.hypot(...a[k].map((x, i) => x - b[k][i])); return !SOLID.test(g.prop || '') && !SOLID.test(e.prop || '') && d('hip') < .65 && d('pel') < 40 && d('sp') < 60 && Math.max(d('fl'), d('fr')) < .85; };
  swap = () => { if (e) still(); };
  const api = {
    speed: 1, wear,
    // flip zeigt die Übung spiegelverkehrt (andere Körperseite), pad und low halten oben und unten Platz für Text frei
    // az überschreibt die Blickrichtung,
    // heat {Muskel: 0 bis 1} färbt Muskeln ein, spin dreht die Figur langsam (Grad je Sekunde)
    // hold {at: [Anteile der Bewegung], s: Sekunden} hält dort kurz an
    // life 0 bis 1: Atmung, Blinzeln, feines Schwanken und ruhige Kamerafahrt; soft blendet beim Wechsel der Übung kurz ab
    show(n, o = {}) { const m = !!o.flip; const go = o.soft && id && (n != id || m != flip); if (go && !soft && near2(n, m)) { blend = { t: 0, p: pose, v: view }; o = { ...o, soft: 0 }; } else if (go) { if (!soft) soft = { t: 0 }; soft.n = n; soft.o = { ...o, soft: 0 }; return api; } if (soft) { soft = null; canvas.style.opacity = 1; } if (!blend || blend.t) { if (n != id || m != flip) blend = null; }
      pad = o.pad || 0; low = o.low || 0; az = o.az; spin = o.spin || 0; life = o.life || 0; heat = o.heat; me.muscle.show(heat); near = o.near ? 1 : 0; mood = o.mood || 0; hold = o.hold; if (!life) now = mood; if (!life) zoom = near;
      if (n != id || m != flip) { if (n != id) { t = 0; wait = 0; if (props) actor.remove(props); props = propsFor(EX[n] || BODY, me.fem); actor.add(props); } id = n; flip = m; me.clothes.plait.userData.reset(); e = EX[n] || BODY; drag = 0; since = 0; still(); } props?.userData.tint?.(o.band); { const k = o.load + '|' + o.neu; if (props?.userData.load && props.userData.k != k) { props.userData.k = k; props.userData.load(o.load || 1, o.neu); } } return api; },
    // Farbe des Studiolichts, sobald es leuchtet: Farbwert, 'bunt' oder nichts für Orange
    light(c) { rainbow = c == 'bunt'; paintLight(rainbow || !c ? '#ff6a3d' : c); },
    // Kommt das Gerät nicht mit, rechnet die Bühne etwas gröber
    ease() { if (sharp > .6) { sharp *= .82; W = 0; } },
    dispose() { r.dispose(); r.forceContextLoss(); },
    // Standbild in eigener Größe, danach läuft alles weiter wie zuvor
    snap(n, o, at, w, h) { const was = [id, e, f, t, props, drag, flip, pad, low, az, spin, life, heat, near, mood, now, hold, zoom, pose, view, blend, soft, wait]; soft = blend = null; e = EX[n] || BODY; id = n; flip = false; f = smooth(n, false); props.visible = false; props = propsFor(e, me.fem); actor.add(props); [drag, spin, life, near, zoom, wait, t] = [0, 0, 0, 0, 0, 0, at * e.len]; hold = null; az = o.az; pad = o.pad || 0; low = o.low || 0; mood = now = o.mood || 0; me.muscle.show(null);
      r.setPixelRatio(1); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); W = canvas.clientWidth; H = canvas.clientHeight; api.render(0); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(canvas, 0, 0, w, h);
      actor.remove(props); [id, e, f, t, props, drag, flip, pad, low, az, spin, life, heat, near, mood, now, hold, zoom, pose, view, blend, soft, wait] = was; props.visible = true; me.muscle.show(heat); W = 0; return c; },
    has: n => !!EX[n], turn(d) { drag += d; }, at(x) { t = x; }, get len() { return e.len; },
    // Hinweis zur Stelle der Bewegung, z. B. Halten: { n: Text, s: Sekunden bis zum Ende }
    get cue() { if (hold && wait > 0 && !soft) return { n: 'Halten', s: wait, d: hold.s }; if (CALM.has(id) && !soft) { const x = clock % (IN + OUT), i = x < IN; return { n: i ? 'Einatmen' : 'Ausatmen', s: i ? IN - x : IN + OUT - x, d: i ? IN : OUT }; } if (!e?.cue || soft) return null; const x = ((t % e.len) + e.len) % e.len, c = e.cue.find(c => x >= c[0] && x < c[1]); return c ? { n: c[2], s: c[1] - x, d: c[1] - c[0] } : null; },
    render(dt) { if (!e || !fit()) return;
      if (soft) { soft.t += dt || .016; canvas.style.opacity = Math.max(0, 1 - soft.t / .13); if (soft.t > .13) { const { n, o } = soft; soft = null; api.show(n, o); turned = .0001; } } else if (turned) { turned += dt || .016; canvas.style.opacity = Math.min(1, turned / .22); if (turned > .22) turned = 0; }
      clock += dt; since += dt; tint(dt); { pace += (api.speed - pace) * Math.min(1, dt * 7); let go = dt * pace * (1 + life * .05 * Math.sin(clock * .53)); if (hold && wait > 0) { wait -= dt; go = 0; } else if (hold) for (const p of hold.at) { const d = (p - (t / e.len) % 1 + 1) % 1 * e.len; if (d > 1e-4 && d <= go) { go = d; wait = hold.s; } } t += go; } if (px == null) drag += dt * spin; let bk = 1; if (blend) { blend.t += dt || .016; const x = Math.min(1, blend.t / .9); bk = x * x * x * (x * (6 * x - 15) + 10); } { const p = living(f, e.len, t, clock, life); pose = blend ? mix(blend.p, p, bk) : p; rig.pose(pose); } spots.userData.tick(rig); shared.uBreath.value = life ? (CALM.has(id) ? 1.5 * airOf(clock) : breathOf(clock)) * life : 0; shared.uBlink.value = life ? blinkOf(clock) : 0; me.clothes.tick(dt); zoom += (near - zoom) * Math.min(1, dt * 5); if (props.userData.tick) { root.updateMatrixWorld(true); props.userData.tick(rig); }
      const o = view = { a: 0, x: e.look[0], y: e.look[1], z: e.look[2], el: e.el ?? .5, tall: e.tall || 2.1, wide: e.wide || 1.5 }; o.a = (flip ? -(az ?? e.az) : az ?? e.az) + drag; if (blend) { const v = blend.v; let da = v.a - o.a; v.a -= 360 * Math.round(da / 360); for (const k in o) o[k] = v[k] + (o[k] - v[k]) * bk; if (bk >= 1) blend = null; }
      const a = (o.a + life * 5 * Math.sin(clock * .21)) * Math.PI / 180, z = zoom * zoom * (3 - 2 * zoom), L = [o.x, o.y + (1.615 - o.y) * z, o.z], tan = Math.tan(cam.fov * Math.PI / 360), mixz = (p, q) => p + (q - p) * z, tall = mixz(o.tall, .44) / (1 - pad - low), D = Math.max(tall / 2 / tan, mixz(o.wide, .34) / 2 / tan / cam.aspect) * (1 + life * .07 * Math.exp(-since * 2.4)) + .5;
      const y = L[1] + D * tan * (pad - low); cam.position.set(L[0] + Math.sin(a) * D, y + (o.el + life * .09 * Math.sin(clock * .17)) * D / 4.5, L[2] + Math.cos(a) * D); cam.lookAt(L[0], y, L[2]); for (const [w, x, z] of room.userData.walls) w.visible = cam.position.x * x + cam.position.z * z < 1.5; r.render(s, cam); }
  };
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', v => { px = v.clientX; canvas.setPointerCapture(v.pointerId); }); canvas.addEventListener('pointermove', v => { if (px != null) { api.turn((px - v.clientX) * .5); px = v.clientX; } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => px = null);
  return api;
}
