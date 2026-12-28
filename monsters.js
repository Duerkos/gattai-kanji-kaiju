// Builds every creature and the city. Exposes window.Mon.
{
const T = THREE;
const INK = 0x1d0d18, PAPER = '#fff6dc';
// One colour of ink per radical slot, used on the kaiju's belly and on every card.
const INKS = ['#d92a17', '#0a7ea4', '#7a2fb5', '#b85a00', '#2f7d32'];
// Eleven monster families. A radical's family sets its colour and headgear.
const FAM = {
  water: { c: 0x2f9be8, a: 0xbfeaff }, fire: { c: 0xff6a1a, a: 0xffd21f }, plant: { c: 0x4fb34a, a: 0x1f7a3a },
  earth: { c: 0xb9793f, a: 0x7d4b25 }, blade: { c: 0x9fb0bd, a: 0xf2f6f8 }, human: { c: 0xffb48a, a: 0x43202c },
  flesh: { c: 0xff7fa5, a: 0xc92f62 }, beast: { c: 0x9a63d6, a: 0xf0c3ff }, house: { c: 0xe04a34, a: 0x2b4a6b },
  sky: { c: 0xffc930, a: 0xffffff }, spirit: { c: 0x35c7b0, a: 0xeafff9 }
};
const sph = new T.SphereGeometry(1, 28, 20), sph2 = new T.SphereGeometry(1, 14, 10), cone = new T.ConeGeometry(1, 1, 16),
  cone4 = new T.ConeGeometry(1, 1, 4), rock = new T.DodecahedronGeometry(1), box = new T.BoxGeometry(1, 1, 1),
  tor = new T.TorusGeometry(1, .2, 10, 26), plane = new T.PlaneGeometry(1, 1), cyl = new T.CylinderGeometry(1, 1, 1, 14);
const mats = {};
const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new T.MeshPhongMaterial({ color: c, shininess: 70, specular: 0x555555, ...o });
const line = new T.MeshBasicMaterial({ color: INK, side: T.BackSide }), pick = new T.MeshBasicMaterial({ color: 0xffffff, side: T.BackSide });
const black = new T.MeshBasicMaterial({ color: INK }), white = new T.MeshBasicMaterial({ color: 0xffffff });

const rng = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => ((h = Math.imul(h ^ h >>> 15, 2246822507) ^ Math.imul(h ^ h >>> 13, 3266489909)) >>> 0) / 4294967296; };

function add(g, geo, m, p, s, r, out = .07) {
  const e = new T.Mesh(geo, m); e.position.set(...p); Array.isArray(s) ? e.scale.set(...s) : e.scale.setScalar(s); if (r) e.rotation.set(...r); g.add(e);
  if (out) { const o = new T.Mesh(geo, line); o.position.copy(e.position); o.rotation.copy(e.rotation); o.scale.set(e.scale.x + out, e.scale.y + out, e.scale.z + out); o.userData.out = 1; g.add(o); }
  return e;
}
const HAT = {
  water(g, a) { [-.34, 0, .34].forEach((x, i) => add(g, cone, mat(a), [x, 1.02 + (i == 1 ? .12 : 0), -.1], [.17, i == 1 ? .7 : .48, .3], [0, 0, -x * .9])); },
  fire(g, a) { [-.4, 0, .4].forEach((x, i) => { add(g, cone, mat(i == 1 ? a : 0xff9a1f), [x, 1.05 + (i == 1 ? .2 : 0), -.05], [.27, i == 1 ? .95 : .6, .27], [0, 0, x * .5]); }); },
  plant(g, a) { add(g, cyl, mat(a), [0, 1.05, 0], [.07, .4, .07], 0, .05); add(g, sph2, mat(0x8fe05a), [-.33, 1.3, 0], [.36, .14, .22], [0, 0, -.45]); add(g, sph2, mat(0x8fe05a), [.33, 1.34, 0], [.36, .14, .22], [0, 0, .5]); },
  earth(g, a) { add(g, rock, mat(a), [-.42, .92, -.1], .3); add(g, rock, mat(0xd8a064), [.05, 1.08, -.1], .34); add(g, rock, mat(a), [.5, .88, -.1], .26); },
  blade(g, a) { add(g, cone, mat(a), [-.5, 1.05, 0], [.15, .75, .15], [0, 0, .45]); add(g, cone, mat(a), [.5, 1.05, 0], [.15, .75, .15], [0, 0, -.45]); },
  human(g, a) { add(g, sph2, mat(a), [0, .74, -.16], [.74, .42, .7]); add(g, sph2, mat(a), [0, 1.3, -.1], .23); },
  flesh(g, a) { for (const x of [-.36, .36]) { add(g, cyl, mat(a), [x, 1.08, 0], [.05, .42, .05], [0, 0, -x * .8], .05); add(g, sph2, mat(a), [x * 1.4, 1.34, 0], .17); } },
  beast(g, a) { for (const x of [-.52, .52]) { add(g, cone4, mat(FAM.beast.c), [x, 1, 0], [.34, .62, .22], [0, 0, -x * .6]); add(g, cone4, mat(a), [x, .97, .1], [.17, .36, .14], [0, 0, -x * .6], 0); } },
  house(g, a) { add(g, cone4, mat(a), [0, 1.16, 0], [.98, .55, .98], [0, .78, 0]); add(g, sph2, mat(0xffd21f), [0, 1.5, 0], .12); },
  sky(g, a) { const t = add(g, tor, mat(a), [0, 1.3, 0], [.48, .48, .48], [1.25, 0, 0], 0); t.userData.spin = 1; add(g, sph2, mat(a), [-.3, .98, -.1], .22); add(g, sph2, mat(a), [.05, 1.05, -.1], .27); add(g, sph2, mat(a), [.38, .97, -.1], .2); },
  spirit(g, a) { add(g, cone, mat(a), [0, 1.15, 0], [.16, .72, .16]); add(g, sph2, mat(a, { emissive: 0x338877 }), [-.85, .95, 0], .15); add(g, sph2, mat(a, { emissive: 0x338877 }), [.85, .95, 0], .15); }
};
// strokes: [{d, c}]; b: [x0,y0,x1,y1] or null for the whole 109-unit square
function strokes(x, list, b, cx, cy, size, w) {
  const bw = b ? Math.max(b[2] - b[0], b[3] - b[1]) : 98, k = Math.min(size / bw, size / 34), mx = b ? (b[0] + b[2]) / 2 : 54.5, my = b ? (b[1] + b[3]) / 2 : 54.5;
  x.save(); x.translate(cx, cy); x.scale(k, k); x.translate(-mx, -my); x.lineCap = x.lineJoin = 'round'; x.lineWidth = w / k;
  for (const s of list) { x.strokeStyle = s.c; x.stroke(new Path2D(s.d)); }
  x.restore();
}
function belly(x, word) {
  const lines = word.split(/[ -]/).reduce((a, w) => { const l = a[a.length - 1]; if (l && (l + ' ' + w).length < 8) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []); x.fillStyle = '#1d0d18'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 54;
  do { f -= 2; x.font = `800 ${f}px "M PLUS Rounded 1c",system-ui,sans-serif`; } while (f > 20 && (lines.some(l => x.measureText(l).width > 164) || f * lines.length > 128)); lines.forEach((l, i) => x.fillText(l, 128, 152 + (i - (lines.length - 1) / 2) * f * 1.02));
}
function face(list, b, r, big, word) {
  const n = big ? 512 : 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(n / 256, n / 256);
  x.fillStyle = PAPER; x.strokeStyle = '#1d0d18'; x.lineWidth = 6; x.beginPath(); x.ellipse(128, 150, 92, 88, 0, 0, 7); x.fill(); x.stroke();
  if (word) belly(x, word); else strokes(x, list, b, 128, 152, big ? 132 : 112, big ? 9 : 11);
  const m = r() * 4 | 0; x.lineWidth = 6; x.fillStyle = '#1d0d18'; x.beginPath();
  if (m == 0) { x.arc(128, 38, 24, .15, Math.PI - .15); x.closePath(); x.fill(); x.fillStyle = '#ff5b6e'; x.beginPath(); x.ellipse(128, 57, 11, 5, 0, 0, 7); x.fill(); }
  else if (m == 1) { x.moveTo(98, 40); x.lineTo(158, 40); x.stroke(); x.fillStyle = '#fff'; for (const q of [108, 138]) { x.beginPath(); x.moveTo(q, 42); x.lineTo(q + 6, 57); x.lineTo(q + 12, 42); x.fill(); x.lineWidth = 3; x.stroke(); } }
  else if (m == 2) { x.ellipse(128, 45, 13, 15, 0, 0, 7); x.fill(); }
  else { x.moveTo(94, 46); [106, 118, 130, 142, 154, 164].forEach((q, i) => x.lineTo(q, i % 2 ? 46 : 36)); x.stroke(); }
  const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
}
function eyes(g, r, scale = 1) {
  const n = [1, 2, 2, 2, 3][r() * 5 | 0], s = (n == 1 ? .36 : n == 2 ? .27 : .21) * scale, xs = n == 1 ? [0] : n == 2 ? [-.38, .38] : [-.5, 0, .5], ps = [], look = r() * .5 - .25;
  for (const x of xs) { const y = .82 + (n == 3 && !x ? .12 : 0); add(g, sph2, white, [x, y, .5], s); const p = new T.Mesh(sph2, black); p.position.set(x + look * s * .6, y, .5 + s * .72); p.scale.set(s * .5, s * .58, s * .4); p.userData.x = x; g.add(p); ps.push(p); }
  return ps;
}
function tag(name) {
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), f = s => `800 ${s}px "M PLUS Rounded 1c","Hiragino Maru Gothic ProN",system-ui,sans-serif`;
  x.font = f(44); const w = Math.min(360, x.measureText(name).width + 34); c.width = w; c.height = 62;
  x.fillStyle = '#1d0d18'; x.beginPath(); const R = 26; x.moveTo(R, 0); x.arcTo(w, 0, w, 62, R); x.arcTo(w, 62, 0, 62, R); x.arcTo(0, 62, 0, 0, R); x.arcTo(0, 0, w, 0, R); x.fill();
  x.font = f(44); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, w / 2, 33, w - 24);
  const m = new T.Mesh(plane, new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false })); m.scale.set(w / 124, .5, 1); m.renderOrder = 5; return m;
}
const drop = g => g.traverse(o => { if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } });

// A radical monster: radius 1, faces +z.
function radical(p, word) {
  const r = rng(p.g + p.n), f = FAM[p.t], g = new T.Group(), b = new T.Group(); g.add(b);
  const sx = .93 + r() * .12, sy = .92 + r() * .1, hue = new T.Color(f.c); hue.offsetHSL((r() - .5) * .05, 0, (r() - .5) * .1);
  for (const x of [-.45, .45]) add(b, sph2, mat(f.a), [x, -.88, .15], [.3, .2, .34]);
  add(b, sph, mat(hue.getHex()), [0, 0, 0], [sx, sy, .85], 0, .08);
  HAT[p.t](b, f.a);
  const m = new T.Mesh(plane, new T.MeshBasicMaterial({ map: face(p.s.map(d => ({ d, c: '#1d0d18' })), p.b, r, 0, word && p.n), transparent: true })); m.position.set(0, -.12, .98); m.scale.setScalar(1.84); b.add(m);
  const eye = eyes(b, r), name = tag(p.n); name.position.set(0, -1, 1.6); g.add(name);
  return { g, b, eye, name, p, set sel(v) { b.traverse(o => { if (o.userData.out) o.material = v ? pick : line; }); } };
}
// A fused kaiju takes its hide from the first radical and its spikes, arms and tail from the others.
function kaiju(k, parts) {
  const r = rng(k.k), ps = k.p.length ? k.p.map(q => parts[q[0]]) : [{ t: Object.keys(FAM)[k.k.codePointAt(0) % 11] }], g = new T.Group(), b = new T.Group(); g.add(b);
  const A = FAM[ps[0].t], B = FAM[(ps[1] || ps[0]).t], C = FAM[(ps[2] || ps[1] || ps[0]).t];
  for (const x of [-.55, .55]) add(b, sph2, mat(B.c), [x, -1.02, .2], [.4, .26, .5]);
  add(b, sph, mat(A.c), [0, 0, 0], [1.02, 1.1, .85], 0, .06);
  const arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .95, .2, .2); add(a, sph2, mat(B.c), [s * .25, .12, .1], [.4, .24, .24], [0, 0, s * .6]); for (const q of [-.12, .1]) add(a, cone, mat(0xffffff), [s * .6, .34 + q, .16], [.07, .24, .07], [0, 0, -s * 1.1], .04); b.add(a); return a; });
  HAT[ps[0].t](b, A.a);
  if (ps[1]) { const h = new T.Group(); HAT[ps[1].t](h, B.a); h.scale.setScalar(.62); h.position.set(-.86, .18, -.3); h.rotation.z = .85; b.add(h); const h2 = h.clone(); h2.position.x = .86; h2.rotation.z = -.85; b.add(h2); }
  add(b, cone, mat(C.c), [-1.05, -.7, -.5], [.32, 1.2, .32], [0, 0, 1.9]);
  const m = new T.Mesh(plane, new T.MeshBasicMaterial({ map: face(ink(k), null, r, 1), transparent: true })); m.position.set(0, -.08, .99); m.scale.setScalar(1.95); b.add(m);
  const eye = eyes(b, r, 1.1); return { g, b, eye, arms };
}
function invader(seed, boss) {
  const r = rng(seed), pal = [[0x4a2a6b, 0xe8468a], [0x274b3a, 0xb8e04a], [0x5a1f2b, 0xffa01f], [0x22406b, 0x4fe0e8], [0x3b3340, 0xff5a3a]][r() * 5 | 0], g = new T.Group(), b = new T.Group(); g.add(b);
  const M = mat(pal[0]), N = mat(pal[1]);
  for (const x of [-.5, .5]) add(b, sph2, M, [x, .1, .1], [.42, .4, .55]);
  add(b, sph, M, [0, 1.05, 0], [.95, 1.12, .8], 0, .06); add(b, sph, mat(0xd9c9a0), [0, .95, .3], [.66, .85, .6], 0, 0);
  add(b, sph, M, [0, 2.2, .25], [.72, .5, .72], 0, .06);
  const jaw = new T.Group(); jaw.position.set(0, 2, .3); add(jaw, sph, M, [0, -.12, .15], [.6, .2, .62], 0, .05); b.add(jaw);
  add(b, sph, mat(0x7a0f1e), [0, 2, .42], [.52, .16, .5], 0, 0);
  for (let i = -2; i < 3; i++) { add(b, cone, white, [i * .19, 2.06, .92 - Math.abs(i) * .09], [.07, .22, .07], [Math.PI, 0, 0], .03); add(jaw, cone, white, [i * .19, .04, .7 - Math.abs(i) * .09], [.06, .18, .06], 0, .03); }
  for (const x of [-.33, .33]) { add(b, sph2, mat(0xffe14a, { emissive: 0x886600 }), [x, 2.46, .72], .17); const p = new T.Mesh(sph2, black); p.position.set(x * .9, 2.45, .87); p.scale.set(.04, .11, .04); b.add(p); add(b, box, M, [x, 2.65, .76], [.4, .09, .16], [0, 0, x > 0 ? .5 : -.5], .04); }
  for (let i = 0; i < 6; i++) add(b, cone, N, [0, 2.75 - i * .42, -.35 - Math.sin(i / 5 * 3) * .5], [.16, .62 - Math.abs(i - 2) * .06, .3], [-.5 - i * .22, 0, 0], .05);
  if (r() < .6 || boss) for (const x of [-.55, .55]) add(b, cone, N, [x, 2.75, .1], [.14, .8, .14], [0, 0, -x * 1.1], .05); else add(b, cone, N, [0, 2.8, .55], [.14, .8, .14], [.5, 0, 0], .05);
  const arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .85, 1.45, .2); add(a, sph2, M, [s * .15, -.1, .32], [.2, .2, .48], [.3, 0, 0]); for (const q of [-.12, 0, .12]) add(a, cone, white, [s * .15 + q, -.2, .82], [.05, .22, .05], [1.6, 0, 0], .03); b.add(a); return a; });
  add(b, cone, M, [.9, .35, -.7], [.4, 2, .4], [-1, 0, -1.4], .06);
  if (boss) { add(b, cone4, mat(0xffd21f), [0, 2.95, .2], [.5, .4, .5], [Math.PI, .78, 0], .05); }
  return { g, b, jaw, arms };
}
const ink = k => k.s.map((d, i) => { const j = k.p.findIndex(q => q[1].includes(i)); return { d, c: j < 0 ? '#1d0d18' : INKS[j % 5] }; });

function city() {
  const s = new T.Scene(); s.fog = new T.Fog(0xff8a4a, 26, 70);
  const c = document.createElement('canvas'); c.width = 64; c.height = 512; const x = c.getContext('2d', { willReadFrequently: true }), gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#c4231f'); gr.addColorStop(.55, '#ee5a2a'); gr.addColorStop(.8, '#ffa54a'); x.fillStyle = gr; x.fillRect(0, 0, 64, 512);
  const sky = new T.Mesh(plane, new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), fog: false })); sky.scale.set(220, 90, 1); sky.position.set(0, 22, -75); s.add(sky);
  const rays = new T.Group(), rm = new T.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: .22, fog: false, side: T.DoubleSide });
  for (let i = 0; i < 16; i++) { const q = new T.BufferGeometry(), a = i / 16 * Math.PI * 2, w = .1; q.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, Math.cos(a - w) * 120, Math.sin(a - w) * 120, 0, Math.cos(a + w) * 120, Math.sin(a + w) * 120, 0], 3)); rays.add(new T.Mesh(q, rm)); }
  rays.position.set(5, 15, -72); s.add(rays);
  const sun = new T.Mesh(new T.CircleGeometry(12, 48), new T.MeshBasicMaterial({ color: 0xffe98a, fog: false })); sun.position.set(5, 15, -70); s.add(sun);
  const fuji = new T.Mesh(new T.CylinderGeometry(3.4, 26, 17, 40, 1), new T.MeshBasicMaterial({ color: 0x8a3b63, fog: false })); fuji.position.set(-19, 7.5, -62); s.add(fuji);
  const cap = new T.Mesh(new T.CylinderGeometry(3.45, 9.4, 5, 11, 1), new T.MeshBasicMaterial({ color: 0xfff1d8, fog: false })); cap.position.set(-19, 13.6, -61.7); s.add(cap);
  const ground = new T.Mesh(plane, new T.MeshLambertMaterial({ color: 0x9a4a3c })); ground.rotation.x = -Math.PI / 2; ground.scale.set(240, 160, 1); ground.position.z = -50; s.add(ground);
  const wc = document.createElement('canvas'); wc.width = 32; wc.height = 64; const w = wc.getContext('2d', { willReadFrequently: true }); w.fillStyle = '#5b2a4a'; w.fillRect(0, 0, 32, 64); for (let i = 0; i < 24; i++) { w.fillStyle = i * 7 % 5 < 2 ? '#ffe08a' : '#3d1b38'; w.fillRect(4 + i % 3 * 9, 4 + (i / 3 | 0) * 7.5, 6, 4); }
  const wm = new T.MeshLambertMaterial({ map: new T.CanvasTexture(wc) }), r = rng('tokyo'), im = new T.InstancedMesh(box, wm, 90), M = new T.Matrix4();
  for (let i = 0; i < 90; i++) { const h = 1.5 + r() * 5, X = (r() - .5) * 60, z = -16 - r() * 28; M.makeScale(1.4 + r() * 1.6, h, 1.6).setPosition(X, h / 2, z); im.setMatrixAt(i, M); } s.add(im);
  const tw = new T.Group(); for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = add(tw, box, mat(0xff4a2a), [sx * .5, 1.4, sz * .5], [.16, 3, .16], [sz * -.22, 0, sx * .22], .05); } add(tw, box, mat(0xffffff), [0, 1.6, 0], [1, .22, 1], 0, .05); add(tw, cone4, mat(0xff4a2a), [0, 4, 0], [.42, 3.4, .42], [0, .78, 0], .05); add(tw, box, mat(0xffffff), [0, 3.4, 0], [.62, .28, .62], 0, .05); tw.position.set(-6.4, 0, -9); tw.scale.setScalar(1.35); s.add(tw);
  // The five foreground buildings are the player's lives.
  const homes = [-2.75, -1.42, 0, 1.38, 2.72].map((X, i) => { const q = new T.Group(), h = [1.15, .8, 1.3, .85, 1.1][i]; add(q, box, wm, [0, h / 2, 0], [.95, h, .8], 0, .07); if (i % 2) add(q, cone4, mat(0x2b4a6b), [0, h + .22, 0], [.86, .45, .86], [0, .78, 0], .05); else add(q, box, mat(0xffd21f), [0, h + .14, .3], [.8, .28, .1], 0, .05); q.scale.setScalar(.82); q.position.set(X, 0, 5.4); s.add(q); return q; });
  s.add(new T.HemisphereLight(0xfff0dd, 0xb0525a, .85)); const l = new T.DirectionalLight(0xffffff, .65); l.position.set(-4, 8, 9); s.add(l);
  return { s, rays, homes };
}
window.Mon = { radical, kaiju, invader, city, ink, INKS, FAM, drop, rng, box, sph2, mat, cyl };
}
