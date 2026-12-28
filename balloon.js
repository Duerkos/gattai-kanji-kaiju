// The enemies: a kanji blown up like a balloon animal, with a head, arms, legs and a bad attitude. Adds Mon.balloon.
{
const T = THREE, INK = 0x1d0d18, SIZE = 4.4;
const SKIN = [0x35d0ff, 0xb7f03c, 0xf6f2ff, 0xc08bff, 0x5cf2b8, 0xff9ce0], HURT = 0xb3122f, SORE = 0xff4a4a;
const line = new T.MeshBasicMaterial({ color: INK, side: T.BackSide }), white = new T.MeshBasicMaterial({ color: 0xffffff }), black = new T.MeshBasicMaterial({ color: INK });
const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path'), ball = new T.SphereGeometry(1, 20, 14), knot = new T.ConeGeometry(1, 1, 10);
const skin = c => new T.MeshPhongMaterial({ color: c, shininess: 120, specular: 0x999999 });

// A sausage along a curve, pinched like a twisted balloon.
function sausage(pts, r, extra = 0) {
  const curve = new T.CatmullRomCurve3(pts), len = curve.getLength(), n = Math.max(8, Math.min(40, Math.round(len * 9))), twists = Math.max(1, Math.round(len / 1.15)), g = new T.TubeGeometry(curve, n, r, 9, false), p = g.attributes.position, c = new T.Vector3(), v = new T.Vector3();
  for (let i = 0; i <= n; i++) {
    const u = i / n, end = Math.min(1, Math.sqrt(1 - Math.max(0, 1 - Math.min(u, 1 - u) * len / r) ** 2) + .02), bulge = (.8 + .32 * Math.abs(Math.sin(u * twists * Math.PI)) ** .6) * end; curve.getPointAt(u, c);
    for (let j = 0; j <= 9; j++) { const k = i * 10 + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(bulge + extra / r).add(c); p.setXYZ(k, v.x, v.y, v.z); }
  }
  g.computeVertexNormals(); return g;
}
function limb(g, m, pts, r) { const q = pts.map(p => new T.Vector3(...p)); g.add(new T.Mesh(sausage(q, r), m), new T.Mesh(sausage(q, r, .06), line)); }
function blob(g, m, p, s, out = .06) { const e = new T.Mesh(ball, m); e.position.set(...p); e.scale.set(...s); g.add(e); if (out) { const o = new T.Mesh(ball, line); o.position.copy(e.position); o.scale.set(s[0] + out, s[1] + out, s[2] + out); g.add(o); } return e; }

// groups: which strokes belong to each root. Every group gets its own skin so it can be hurt alone.
function balloon(k, groups, boss) {
  const r = Mon.rng(k.k + Math.random()), base = SKIN[r() * SKIN.length | 0], g = new T.Group(), b = new T.Group(), body = new T.Group(); g.add(b); b.add(body);
  const S = SIZE / 98, R = Math.min(.29, Math.max(.135, .33 - k.s.length * .0105)), skins = groups.map(() => skin(base)), spare = skin(base), parts = groups.map(() => new T.Group()), rest = new T.Group(); body.add(rest, ...parts);
  let top = -9, topX = 0, low = 9, lowX = 0, left = 9, leftY = 0, right = -9, rightY = 0;
  k.s.forEach((d, i) => {
    pathEl.setAttribute('d', d); const L = pathEl.getTotalLength(), n = Math.max(3, Math.ceil(L / 7)), pts = [];
    for (let j = 0; j <= n; j++) { const q = pathEl.getPointAtLength(L * j / n); pts.push(new T.Vector3((q.x - 54.5) * S, (54.5 - q.y) * S, i % 3 * .05)); }
    for (const q of pts) { if (q.y > top) { top = q.y; topX = q.x; } if (q.y < low) { low = q.y; lowX = q.x; } if (q.x < left) { left = q.x; leftY = q.y; } if (q.x > right) { right = q.x; rightY = q.y; } }
    const j = groups.findIndex(a => a.includes(i)), at = j < 0 ? rest : parts[j]; at.add(new T.Mesh(sausage(pts, R), j < 0 ? spare : skins[j]), new T.Mesh(sausage(pts, R, .055), line));
  });
  // head: a balloon dog, bunny or giraffe with googly eyes
  const head = new T.Group(), kind = r() * 3 | 0, hx = topX, up = kind == 2 ? 1 : .5; head.position.set(hx, top + up, .15); b.add(head);
  limb(b, spare, [[hx, top - .3, .02], [hx + .06, top + up * .4, .05], [hx, top + up, .1]], .2);
  blob(head, spare, [0, 0, 0], [.72, .56, .55]);
  for (const s of [-1, 1]) limb(head, spare, kind == 0 ? [[s * .5, .3, 0], [s * .85, .25, 0], [s * .95, -.25, 0]] : kind == 1 ? [[s * .25, .4, 0], [s * .35, .85, 0], [s * .5, 1.3, 0]] : [[s * .3, .4, 0], [s * .35, .62, 0], [s * .36, .8, 0]], kind == 1 ? .19 : .15);
  const eyes = [-1, 1].map(s => { const q = new T.Group(), w = .27 + r() * .07; q.position.set(s * .31, .2, .42); blob(q, white, [0, 0, 0], [w, w, .2], .045); const pupil = new T.Mesh(ball, black); pupil.position.set(-.05, -.02, .19); pupil.scale.set(.11, .13, .06); q.add(pupil); const x = new T.Group(); for (const a of [-.78, .78]) { const bar = new T.Mesh(new T.BoxGeometry(.42, .09, .06), black); bar.rotation.z = a; bar.position.z = .22; x.add(bar); } x.visible = false; q.add(x); q.userData = { pupil, x }; head.add(q); return q; });
  const mouth = new T.Mesh(ball, new T.MeshBasicMaterial({ color: 0x7a0f1e })); mouth.position.set(0, -.24, .5); mouth.scale.set(.26, .06, .08); head.add(mouth);
  const cone = new T.Mesh(knot, spare); cone.position.set(right + .05, rightY - .12, -.1); cone.rotation.z = 2.4; cone.scale.set(.18, .3, .18); b.add(cone);
  const arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s < 0 ? left : right, s < 0 ? leftY : rightY, -.05); limb(a, spare, [[-s * .25, 0, 0], [s * .45, -.15, .1], [s * .8, .25, .2]], .13); blob(a, white, [s * .88, .38, .25], [.24, .24, .2]); b.add(a); return a; });
  const legs = [-1, 1].map(s => { const a = new T.Group(); a.position.set(lowX + s * .12, low, -.05); limb(a, spare, [[0, .28, 0], [s * .3, -.2, 0], [s * .34, -.62, 0]], .15); blob(a, white, [s * .4, -.68, .15], [.3, .17, .36]); b.add(a); return a; });
  if (boss) { const m = new T.Mesh(new T.CylinderGeometry(.5, .36, .34, 6, 1), skin(0xffd21f)); m.position.set(0, .68, 0); head.add(m); }
  const all = [...skins, spare];
  return {
    g, b, body, head, eyes, mouth, arms, legs, parts, base, balloon: 1, flap: 0, dizzy: 0, move: ['bob', 'hop', 'sway', 'spin'][r() * 4 | 0], t: r() * 9, foot: low - .85, hits: parts.map(() => 0),
    hurt(i) { this.hits[i] = 1; skins[i].color.set(0xffffff); skins[i].emissive.set(0xffffff); this.flash = i; this.flashT = .22; this.dizzy = Math.max(this.dizzy, 1); },
    settle(i) { skins[i].emissive.set(0x3a0010); skins[i].color.set(HURT); },
    ko() { all.forEach(m => m.color.set(SORE)); for (const e of eyes) { e.userData.x.visible = true; e.userData.pupil.visible = false; } this.dizzy = 99; },
    drop() { g.traverse(o => { if (o.geometry && o.geometry != ball && o.geometry != knot) o.geometry.dispose(); }); all.forEach(m => m.dispose()); }
  };
}
Mon.balloon = balloon; Mon.HURT = '#b3122f';
}
