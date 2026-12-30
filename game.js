{
const $ = i => document.getElementById(i), T = THREE;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rand = n => Math.random() * n | 0, any = a => a[rand(a.length)], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const shuffle = a => { for (let i = a.length; i > 1;) { const j = rand(i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const ruby = s => esc(s).replace(/\{([^|{}]+)\|([^{}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>'), plain = s => s.replace(/\{([^|{}]+)\|([^{}]+)\}/g, '$1');
// Shrinks a label until its longest word fits.
const fit = (e, max, min = 13) => { for (let f = max; f >= min; f -= 1) { e.style.fontSize = f + 'px'; if (e.scrollWidth <= e.clientWidth) break; } };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- looking things up ----------
   Two choices in Options: one site or app for kanji (S.kd), one for words (S.wd). Akebi is an Android app that takes text
   from the share menu. A web page cannot open it on a given word directly, so its button opens that menu. Where there is
   none, the word is copied instead. */
const PLAY = 'https://play.google.com/store/apps/details?id=com.craxic.akebifree';
const DICT = {
  k: { koohii: ['Koohii', 'https://kanji.koohii.com/study/kanji/', 'Kanji Koohii: Heisig stories by other learners. Needs a free account.'], akebi: ['Akebi', '', 'Akebi: Android app, works offline.'], jisho: ['Jisho', 'https://jisho.org/search/', 'Jisho: readings, stroke order and words.', '%20%23kanji'], kanshudo: ['Kanshudo', 'https://www.kanshudo.com/kanji/', 'Kanshudo: components, level and example words.'], wiki: ['Wiktionary', 'https://en.wiktionary.org/wiki/', 'Wiktionary: origin and history of the kanji.', '#Japanese'] },
  w: { akebi: ['Akebi', '', 'Akebi: Android app, works offline.'], jisho: ['Jisho', 'https://jisho.org/search/', 'Jisho: the classic online dictionary.'], takoboto: ['Takoboto', 'https://takoboto.jp/?q=', 'Takoboto: dictionary with conjugations and examples.'], jpdb: ['jpdb', 'https://jpdb.io/search?q=', 'jpdb: how common a word is, with examples.'], weblio: ['Weblio', 'https://ejje.weblio.jp/content/', 'Weblio: big Japanese-English dictionary, in Japanese.'] }
};
const dict = t => DICT[t][S[t + 'd']] || Object.values(DICT[t])[0];
function lookup(w, t, cls = '') {
  const [n, url, , end = ''] = dict(t), a = `class="ak ${cls}" data-ak="${esc(w)}" aria-label="Look up ${esc(w)} in ${n}"`, b = `<b lang="ja">${esc(w)}</b><i>${n}</i>`;
  return url ? `<a ${a} href="${url}${encodeURIComponent(w)}${end}" target="_blank" rel="noopener">${b}</a>` : `<button ${a}>${b}</button>`;
}
let noteT = 0;
function note(html) { const e = $('note'); e.innerHTML = html; e.hidden = false; clearTimeout(noteT); noteT = setTimeout(() => e.hidden = true, 7000); }
async function copy(w) { try { await navigator.clipboard.writeText(w); return true; } catch { } const t = document.createElement('textarea'); t.value = w; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } t.remove(); return ok; }
async function toAkebi(w) {
  if (/Android/.test(navigator.userAgent) && navigator.share) try { await navigator.share({ text: w }); return; } catch (e) { if (e?.name == 'AbortError') return; }
  const ok = await copy(w); note(`<span>${ok ? `Copied <b lang="ja">${esc(w)}</b>. Paste it in Akebi.` : `Look up <b lang="ja">${esc(w)}</b> in Akebi.`}</span><a href="${PLAY}" target="_blank" rel="noopener">Get Akebi</a>`);
}
document.addEventListener('click', e => { const b = e.target.closest?.('[data-ak]'); if (!b) return; if (G) pause(true); if (b.tagName == 'BUTTON') toAkebi(b.dataset.ak); });

/* ---------- saved settings and progress: m[kanji] = [stars 0-3, times seen, last was a miss] ---------- */
const KEY = 'gattai1';
let S = { lv: 5, pool: 'top', speed: 0, kd: 'koohii', wd: 'akebi', en: false, spoil: false, voice: true, sound: true, best: {}, m: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { }
let cloud = null;
const save = up => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } if (up && cloud) cloud.set({ m: S.m, best: S.best }).catch(() => { }); };
(async () => {
  try {
    const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]); if (!db || !user) return;
    const doc = db.doc('data/users/' + await user.id() + '/save'), snap = await doc.get();
    if (snap.metadata?.fromCache) return;
    if (snap.exists) { const d = snap.data(); for (const k in d.m || {}) if (!S.m[k] || d.m[k][1] > S.m[k][1]) S.m[k] = [...d.m[k]]; for (const k in d.best || {}) S.best[k] = Math.max(S.best[k] || 0, d.best[k]); }
    cloud = doc; save(); menu();
  } catch { }
})();

/* ---------- data ---------- */
let P = null; const L = {}, loading = {};
const load = l => loading[l] ||= Promise.all([P ? 0 : loading.p ||= fetch('parts.json').then(r => r.json()).then(d => Mon.P = P = d), fetch(`n${l}.json`).then(r => r.json())]).then(([, d]) => { d.forEach(r => r.l = l); L[l] = d; }).catch(e => { delete loading[l]; delete loading.p; throw e; });
const levels = () => S.lv ? [S.lv] : [5, 4, 3, 2, 1], cls = i => P[i].e ?? i, sig = a => a.map(cls).sort((x, y) => x - y).join();
const cut = document.createElementNS('http://www.w3.org/2000/svg', 'path');
// A root exactly as this kanji writes it, so what stands in the pit is what is drawn on the enemy.
function rootOf(k, i) {
  const c = k.cut ||= []; if (c[i]) return c[i]; const [id, at] = k.p[i], s = at.map(j => k.s[j]); let a = 999, b = 999, x = 0, y = 0;
  for (const d of s) { cut.setAttribute('d', d); const n = cut.getTotalLength(); for (let t = 0; t <= 10; t++) { const q = cut.getPointAtLength(n * t / 10); a = Math.min(a, q.x); b = Math.min(b, q.y); x = Math.max(x, q.x); y = Math.max(y, q.y); } }
  return c[i] = { ...P[id], s, b: [a, b, x, y] };
}
const COUNT = { 5: 79, 4: 166, 3: 367, 2: 366, 1: 1036, 0: 2014 };
const kanjiSVG = (k, cls = '') => `<svg viewBox="4 4 101 101" class="${cls}" role="img" aria-label="${k.k}" fill="none" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">${Mon.ink(k).map((s, i) => `<path pathLength="1" style="--i:${i}" stroke="${s.c}" d="${s.d}"/>`).join('')}</svg>`;
const partSVG = (p, c) => { const [a, b, x, y] = p.b, s = Math.max(x - a, y - b, 26) + 12; return `<svg viewBox="${(a + x - s) / 2} ${(b + y - s) / 2} ${s} ${s}" fill="none" stroke="${c}" stroke-width="${s / 15}" stroke-linecap="round" stroke-linejoin="round">${p.s.map(d => `<path d="${d}"/>`).join('')}</svg>`; };
const recipe = k => k.p.length ? k.p.map((q, i, a, c = a.ink ||= Mon.inks(k)) => `<span class="root" style="color:${c[i]}">${partSVG(rootOf(k, i), c[i])}${S.en ? esc(P[q[0]].n) : ''}</span>`).join('<span>+</span>') : '<span>stands alone</span>';

/* ---------- sound ---------- */
let AC, master, noiseBuf;
const audio = () => { if (AC) { AC.resume(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createDynamicsCompressor(); const g = AC.createGain(); g.gain.value = .5; master.connect(g).connect(AC.destination); noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { } };
function tone(f, to, d, v = .3, type = 'square', at = 0) { if (!AC || !S.sound) return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d); }
function hiss(d, v, f, to = f, at = 0) { if (!AC || !S.sound) return; const t = AC.currentTime + at, s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf; s.loop = true; q.type = 'bandpass'; q.Q.value = .8; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(g).connect(master); s.start(t); s.stop(t + d); }
const FX = {
  tap: n => tone(330 * 1.26 ** n, 520 * 1.26 ** n, .1, .22), untap: () => tone(400, 200, .1, .15),
  fuse: () => { [0, 1, 2, 3].forEach(i => tone(260 * 1.33 ** i, 300 * 1.33 ** i, .14, .2, 'square', i * .06)); hiss(.4, .4, 400, 6000); },
  slam: () => { tone(130, 30, .5, .9, 'sine'); hiss(.4, .6, 300, 80); },
  roar: p => { tone(150 * p, 55 * p, .7, .35, 'sawtooth'); tone(158 * p, 48 * p, .7, .3, 'sawtooth', .02); hiss(.7, .5, 700 * p, 200); },
  beam: () => { tone(1500, 200, .7, .2, 'sawtooth'); hiss(.8, .5, 3000, 500); }, boom: () => { tone(90, 22, .9, 1, 'sine'); hiss(1, 1, 900, 60); },
  bad: () => { tone(180, 90, .28, .3); tone(170, 80, .28, .3, 'square', .1); }, good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .16, .18, 'triangle', i * .07)),
  squeak: (p = 1) => { tone(700 * p, 1500 * p, .13, .12, 'sine'); tone(1400 * p, 900 * p, .1, .06, 'triangle', .12); }, pump: i => { tone(260 + i * 70, 420 + i * 90, .11, .16, 'sine'); hiss(.12, .22, 1800, 3200); },
  ouch: () => { tone(900, 260, .22, .26, 'square'); tone(1300, 420, .26, .16, 'sine', .03); hiss(.1, .7, 1600, 500); }, giggle: () => [0, 1, 2, 3, 4].forEach(i => tone(900 + (i % 2) * 260, 760 + (i % 2) * 220, .08, .15, 'square', i * .09)),
  raspberry: d => { for (let i = 0; i < d * 22; i++) tone(230 - i * 3 + Math.random() * 60, 120, .05, .2, 'sawtooth', i / 22); hiss(d, .4, 2600, 500); }, pop: () => { hiss(.09, 1, 2500, 700); tone(500, 60, .1, .7, 'square'); },
  bounce: () => tone(200 + rand(120), 90, .07, .1, 'sine')
};
let beat = 0, nextBeat = 0;
function music() {
  if (!AC || !S.sound || !G || G.paused || AC.state != 'running') { nextBeat = 0; return; }
  const step = 60 / (G.boss ? 168 : 138 + Math.min(G.combo, 6) * 4) / 2; if (!nextBeat || nextBeat < AC.currentTime - .3) nextBeat = AC.currentTime + .05;
  while (nextBeat < AC.currentTime + .12) {
    const at = nextBeat - AC.currentTime, b = beat % 16, bass = [55, 55, 65.4, 55, 73.4, 55, 65.4, 49][(beat >> 1) % 8] * ((beat >> 5) % 2 ? 1.122 : 1);
    if ([0, 3, 6, 8, 11, 14].includes(b)) tone(105, 38, .2, .5, 'sine', at); if (b % 4 == 2) hiss(.06, .16, 7000, 7000, at); if (b == 4 || b == 12) hiss(.13, .3, 1800, 900, at);
    if (b % 2 == 0) tone(bass, bass, .13, .13, 'sawtooth', at); if (G.combo > 2 && b % 2) tone(bass * 8 * [1, 1.2, 1.5, 1.8][(beat >> 1) % 4], bass * 8, .08, .05, 'square', at);
    nextBeat += step; beat++;
  }
}
let jaVoice = null, tts = null;
const synth = window.speechSynthesis, findVoice = () => { try { jaVoice = synth.getVoices().find(v => /^ja/i.test(v.lang)) || null; } catch { } };
if (synth) { findVoice(); synth.addEventListener?.('voiceschanged', findVoice); }
let onVoice = null; // called when the sound of the current line really starts
window.claude?.use?.('tts').then(t => { tts = t; t?.onState?.(e => { if (e.state == 'speaking') onVoice?.(); }); }).catch(() => { });
function hush() { onVoice = null; try { if (synth?.speaking) synth.cancel(); } catch { } if (tts?.active?.()) tts.stop().catch(() => { }); }
// Says a line and calls show() when its sound starts, so text and voice arrive together. With no sound by `cap`
// seconds the text comes alone and the late voice is dropped.
function voice(text, show = () => { }, pitch = 1, cap = 3) {
  const g = G, go = () => { if (onVoice != go) return; onVoice = null; if (G == g) show(); }; onVoice = go;
  if (!S.voice || !(synth && jaVoice) && !tts) return go();
  if (synth && jaVoice) try { if (synth.speaking) synth.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = jaVoice; u.lang = 'ja-JP'; u.pitch = pitch; u.rate = 1.1; u.onstart = u.onerror = go; synth.speak(u); } catch { go(); }
  else tts.speak(text, { language: 'ja', rate: 1.2 }).catch(e => { if (e?.code == 'not_granted') tts = null; if (e?.code != 'stopped') go(); });
  if (g) wait(cap).then(() => { if (onVoice != go) return; if (!jaVoice) hush(); onVoice = go; go(); });
}
// A line due in `lead` seconds. The slower voice is asked for at once, to use up its delay during the animation.
async function line(text, show, lead) {
  let on = false; const f = () => { if (!on) { on = true; show(); } }, slow = S.voice && !jaVoice && tts; if (!slow) await wait(lead);
  voice(text, f, clamp((foe?.pitch || 1) + .2, .5, 2)); for (let t = 0; t < 3.3 && !on; t += .05) await wait(.05); f();
}
// Monster babble: every kana becomes a squeaky vowel made on the spot, so short cries have no delay at all.
const FORM = [[800, 1250], [300, 2300], [340, 1300], [500, 1900], [500, 900]], KANA = ['あかさたなはまやらわがざだばぱぁゃ', 'いきしちにひみりぎじぢびぴぃ', 'うくすつぬふむゆるぐずづぶぷぅゅっ', 'えけせてねへめれげぜでべぺぇ', 'おこそとのほもよろをごぞどぼぽぉょん'];
function babble(text, p = 1.2) {
  if (!AC || !S.sound) return; let t = AC.currentTime + .01, v = 0, n = 0;
  for (const c of text) {
    if (/[！？!?、。「」\s]/.test(c)) continue; if (++n > 11) break; const h = /[ァ-ヶ]/.test(c) ? String.fromCharCode(c.charCodeAt(0) - 96) : c, i = KANA.findIndex(r => r.includes(h)), d = /[ー〜…]/.test(c) ? .13 : .085; v = i < 0 ? /[ー〜…]/.test(c) ? v : rand(5) : i;
    const o = AC.createOscillator(), f = 210 * p * (.9 + Math.random() * .25); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.15, t); o.frequency.exponentialRampToValueAtTime(f, t + d);
    for (const [k, q] of FORM[v].entries()) { const b = AC.createBiquadFilter(), g = AC.createGain(); b.type = 'bandpass'; b.frequency.value = q * (.8 + p * .25); b.Q.value = 6; g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(k ? .7 : 1.1, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(b).connect(g).connect(master); }
    o.start(t); o.stop(t + d + .02); t += d * .92;
  }
}

/* ---------- 3D stage: one canvas, two viewports (city and pit) ---------- */
let R = null;
try { R = new T.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' }); } catch { $('load').textContent = 'This game needs WebGL, which this browser has turned off.'; $('start').disabled = true; }
if (R) { R.setScissorTest(true); R.autoClear = false; }
const town = Mon.city(), cam = new T.PerspectiveCamera(42, 1, .1, 200);
const pitS = new T.Scene(), pcam = new T.OrthographicCamera(0, 1, 1, 0, -500, 500); pcam.position.z = 0;
pitS.add(new T.HemisphereLight(0xffffff, 0x7aa0a8, .8)); { const l = new T.DirectionalLight(0xffffff, .6); l.position.set(-1, 2, 3); pitS.add(l); }
let G = null, slow = 0, ratio = 2, A = { x: 0, y: 0, w: 1, h: 1 }, B = A, W = 1, H = 1, shake = 0;
function layout() {
  W = innerWidth; H = innerHeight; if (!R) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, ratio)); R.setSize(W, H, false);
  if (G) { A = $('arena').getBoundingClientRect(); B = $('pit').getBoundingClientRect(); } else { const p = $('panel').getBoundingClientRect(), side = p.left > W * .3; A = side ? { left: 0, top: 0, width: p.left, height: H } : { left: 0, top: 0, width: W, height: Math.max(p.top, 200) }; B = null; }
  cam.aspect = A.width / A.height; cam.updateProjectionMatrix();
  if (B) { pcam.right = B.width; pcam.top = B.height; pcam.updateProjectionMatrix(); const n = G.size, q = clamp(Math.sqrt(B.width * B.height * .43 / (n * Math.PI)), 22, 62); for (const m of pit) m.r *= q / rad; rad = q; }
}
addEventListener('resize', layout);

/* ---------- time: every wait and tween runs on game time, so pausing and quitting just work ---------- */
let tw = [];
const tween = (d, f, ease = t => t) => new Promise(r => tw.push({ t: 0, d, f: t => f(ease(t)), r })), wait = d => tween(d, () => { });
const out = t => 1 - (1 - t) ** 3, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
let bits = [];
function burst3(p, n, cols, v = 6, s = .22) { if (calm) n = n / 4 | 0; for (let i = 0; i < n; i++) { const m = new T.Mesh(i % 2 ? Mon.box : Mon.sph2, Mon.mat(any(cols))); m.position.copy(p); m.scale.setScalar(s * (.5 + Math.random())); town.s.add(m); bits.push({ m, v: new T.Vector3((Math.random() - .5) * v * 2, Math.random() * v * 1.4, (Math.random() - .5) * v), t: 1 + Math.random() * .6 }); } }

/* ---------- the pit ---------- */
let pit = [], rad = 36;
function spawn(id, look = P[id]) {
  const m = Mon.radical(look); m.look = look; m.id = id; m.r = rad * (.92 + Math.random() * .16); m.x = m.r + Math.random() * (B.width - 2 * m.r); m.y = B.height + m.r * (1.5 + Math.random() * 5); m.vx = (Math.random() - .5) * 120; m.vy = 0; m.a = 0; m.hop = Math.random() * 3; m.s = 1; m.blink = Math.random() * 4; m.name.visible = false; pitS.add(m.g); pit.push(m); return m;
}
function gone(m) { pit = pit.filter(q => q != m); pitS.remove(m.g); Mon.drop(m.g); }
function physics(dt) {
  const w = B.width, h = B.height;
  for (const m of pit) {
    if (m.fly) continue; m.vy -= 1500 * dt; m.hop -= dt;
    if (m.hop < 0) { m.hop = m.cue ? .5 : 2 + Math.random() * 5; if (m.y < h * .8) { m.vy += m.cue ? 420 : 150 + Math.random() * 130; m.vx += (Math.random() - .5) * 140; } }
    m.vx *= 1 - 1.5 * dt; m.x += m.vx * dt; m.y += m.vy * dt;
  }
  for (let k = 0; k < 5; k++) {
    for (let i = 0; i < pit.length; i++) for (let j = i + 1; j < pit.length; j++) {
      const a = pit[i], b = pit[j]; if (a.fly || b.fly) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, o = (a.r + b.r) * 1.04 - d;
      if (o > 0) { const nx = dx / d, ny = dy / d; a.x -= nx * o / 2; a.y -= ny * o / 2; b.x += nx * o / 2; b.y += ny * o / 2; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const q = v * .62; a.vx += q * nx; a.vy += q * ny; b.vx -= q * nx; b.vy -= q * ny; } }
    }
    for (const m of pit) { if (m.fly) continue; if (m.x < m.r) { m.x = m.r; m.vx = Math.abs(m.vx) * .5; } if (m.x > w - m.r) { m.x = w - m.r; m.vx = -Math.abs(m.vx) * .5; } const f = m.r * 1.28; if (m.y < f) { m.y = f; if (m.vy < -260) FX.bounce(); m.vy = m.vy < -60 ? -m.vy * .35 : 0; } }
  }
  for (const m of pit) {
    m.a += ((m.fly ? 0 : clamp(-m.vx / 500, -.3, .3)) - m.a) * Math.min(1, dt * 8); m.blink -= dt; if (m.blink < -.12) m.blink = 1.5 + Math.random() * 4;
    const sq = m.fly ? 0 : clamp(Math.abs(m.vy) / 3200, 0, .13), k = m.r * m.s * .93 * (G.sel.includes(m) ? 1.1 + Math.sin(G.t * 12) * .03 : 1);
    m.g.position.set(m.x, m.y - m.r * .06, m.fly ? 200 : -m.y * .15 + (G.sel.includes(m) ? 120 : 0)); m.b.rotation.z = m.a; m.g.scale.set(k * (1 - sq), k * (1 + sq), k);
    for (const e of m.eye) e.visible = m.blink > 0;
    m.name.visible = !m.fly && S.en && !G.solo;
  }
}
// Bubbles move on game time, so they freeze with the pause screen.
let pops = [];
const pop = (x, y, t) => { const e = document.createElement('span'); e.textContent = t; e.style.left = clamp(x, 60, B.width - 60) + 'px'; e.style.top = Math.max(38, B.height - y) + 'px'; $('pops').append(e); pops.push({ e, t: 0 }); };
function popStep(dt) { for (const p of pops) { p.t += dt; const u = p.t / .95; p.e.style.transform = `translate(-50%,${-100 - u * 45}%) scale(${u < .2 ? .4 + u * 3.5 : 1.1 - Math.min(.1, u - .2)})`; if (u >= 1) p.e.remove(); } pops = pops.filter(p => p.t < .95); }
$('pit').addEventListener('pointerdown', e => {
  if (!G || G.phase != 'pick' || G.paused) return; const r = $('pit').getBoundingClientRect(), x = e.clientX - r.left, y = r.height - (e.clientY - r.top);
  const m = pit.filter(q => !q.fly).map(q => [Math.hypot(q.x - x, q.y - y) / q.r, q]).sort((a, b) => a[0] - b[0])[0]; if (!m || m[0] > 1.35) return; G.mode == 'balloon' ? hurl(m[1]) : toggle(m[1]);
});
function toggle(m) {
  const i = G.sel.indexOf(m);
  if (i >= 0) { G.sel.splice(i, 1); m.sel = false; FX.untap(); } else { if (G.sel.length >= G.need) return; G.sel.push(m); m.sel = true; m.vy = 260; FX.tap(G.sel.length - 1); pop(m.x, m.y + m.r, (m.look.g || '…') + '！'); }
  sockets(); if (G.sel.length == G.need) { G.phase = 'judge'; judge(); }
}
function sockets() {
  if (G.mode == 'balloon') return roots();
  const k = G.k, show = G.reveal; $('target').className = $('sockets').className = G.need > (innerWidth < 430 ? 2 : 3) ? 'many' : '';
  $('sockets').innerHTML = (k.p.length ? k.p : [[-1]]).map((q, i) => { const m = G.sel[i]; return `<div class="sock ${m ? 'on' : ''}"><span>${m ? partSVG(m.look, '#1d0d18') : show > i && q[0] >= 0 ? partSVG(rootOf(k, i), 'rgba(29,13,24,.45)') : '?'}</span></div>`; }).join('');
}

/* ---------- a bout ---------- */
const SPEED = [{ n: 'Calm', g: 50, w: 14 }, { n: 'Wild', g: 25, w: 8 }, { n: 'Insane', g: 13, w: 5 }];
const CRY = [['くらえ！{w}！', 'Take this! “{m}”!'], ['見よ！{w}！', 'Behold! “{m}”!'], ['必殺・{w}！', 'Finishing move: “{m}”!'], ['うおおお！{w}ーっ！', 'Raaaah! “{m}”!'], ['{w}ビーム！', '“{m}” beam!'], ['{w}パンチ！', '“{m}” punch!']];
const pool = () => { let a = levels().flatMap(l => L[l] || []); if (S.pool == 'top') a = levels().flatMap(l => (L[l] || []).slice(0, S.lv ? 100 : 40)); if (S.pool == 'weak') a = a.filter(k => S.m[k.k]?.[2] || (S.m[k.k] && S.m[k.k][0] < 2)); return a; };
function choose(n) {
  const a = S.lv ? pool() : shuffle(pool()), seen = shuffle(a.filter(k => S.m[k.k] && S.m[k.k][0] < 3)).sort((x, y) => S.m[y.k][2] - S.m[x.k][2]), fresh = shuffle(a.filter(k => !S.m[k.k]).slice(0, 40)), done = shuffle(a.filter(k => S.m[k.k]?.[0] >= 3));
  const r = [...seen.splice(0, 3), ...fresh.splice(0, n - 4), ...done.splice(0, 1), ...seen, ...fresh, ...done].slice(0, n), rest = shuffle(levels().flatMap(l => L[l] || []).filter(k => !r.includes(k)));
  // At most two lone kanji per bout: fusing is the game.
  let solo = 0; const pickd = [...r, ...rest.slice(0, Math.max(0, n - r.length))].filter(k => k.p.length || ++solo <= 2);
  for (const k of [...fresh, ...seen, ...done, ...shuffle(a.slice()), ...rest]) if (pickd.length < n && k.p.length && !pickd.includes(k)) pickd.push(k);
  return shuffle(pickd);
}
async function start(list) {
  audio(); $('load').textContent = 'Waking the monsters…'; $('start').disabled = true;
  try { await Promise.all([...levels().map(load), load(5)]); } catch { $('load').textContent = 'The monsters did not load. Check your connection and press Fight again.'; $('start').disabled = false; return; }
  $('load').textContent = ''; $('start').disabled = false;
  if (S.pool == 'weak' && !list && !pool().length) { $('load').textContent = 'No weak spots here yet. Play the top 100 first.'; return; }
  await document.fonts?.load?.('800 40px "M PLUS Rounded 1c"').catch(() => { });
  quit(); const q = list ? shuffle([...list]) : choose(7);
  // Open with a kanji that has roots, and keep the fusion waves (3 and 6) for ones that can fuse.
  for (const i of [0, 2, 5]) if (q[i] && !q[i].p.length) { const j = q.findIndex((k, j) => k.p.length && ![0, 2, 5].includes(j)); if (j > 0) [q[i], q[j]] = [q[j], q[i]]; }
  G = { queue: q, n: 0, t: 0, score: 0, combo: 0, top: 0, lives: 5, sel: [], phase: 'intro', size: 12, log: new Map(), k: null, need: 0, reveal: 0, gauge: 0, wild: 0, paused: false, attacks: 0, mode: '' };
  $('menu').hidden = true; $('app').dataset.screen = 'game'; $('quiz').hidden = $('burst').hidden = $('banner').hidden = true; $('sheet').hidden = $('dex').hidden = true;
  town.homes.forEach(h => { h.position.y = 0; h.rotation.set(0, 0, 0); h.visible = true; }); hud(); G.k = q[0]; G.need = Math.max(1, q[0].p.length); G.mode = 'balloon'; G.left = []; roots(); layout(); run().catch(console.error);
}
function quit() { hush(); for (const m of [...pit]) gone(m); tw = []; pops = []; $('pops').textContent = ''; $('say').hidden = $('blast').hidden = true; clearStage(); G = null; }
let foe = null, hero = null;
function clearStage() { for (const o of [foe, hero]) if (o) { town.s.remove(o.g); Mon.drop(o.g); o.drop?.(); } foe = hero = null; bits.forEach(b => town.s.remove(b.m)); bits = []; }
function hud() { $('lives').innerHTML = '<i></i>'.repeat(G.lives) + '<i class="x"></i>'.repeat(5 - G.lives); $('score').textContent = G.score.toLocaleString('en'); const c = $('combo'); c.hidden = G.combo < 2; if (c.textContent != '×' + G.combo) { c.textContent = '×' + G.combo; c.style.animation = 'none'; c.offsetWidth; c.style.animation = ''; } }
function ask() { if (G.mode == 'balloon') return roots(); const k = G.k, kw = $('keyword'); kw.textContent = k.w; kw.style.fontSize = ''; $('asklabel').textContent = G.solo ? 'Weak point: find this kanji' : G.boss ? 'The boss fears' : 'Its weak point'; sockets(); for (let f = 34; f > 13 && kw.scrollWidth > kw.clientWidth; f -= 1.5) kw.style.fontSize = f + 'px'; }
const banner = (a, b) => { $('banner').innerHTML = `<div>${a}<small>${b}</small></div>`; $('banner').hidden = false; $('banner').style.animation = 'none'; $('banner').offsetWidth; $('banner').style.animation = ''; };

async function run() {
  const waves = G.queue.length;
  for (let i = 0; i < waves; i++) { G.n = i + 1; if (!await wave(G.queue[i], i + 1, 1)) return over(false); }
  const miss = [...G.log].filter(([, v]) => !v.ok).map(([k]) => k), rest = shuffle([...G.log.keys()].filter(k => !miss.includes(k))), bossK = [...shuffle(miss), ...rest].slice(0, 3);
  G.boss = bossK.length; banner('強敵！', 'Boss: you have met its kanji'); FX.roar(.6); await wait(1.5); $('banner').hidden = true;
  for (let i = 0; i < bossK.length; i++) { G.bossHP = bossK.length - i; if (!await wave(bossK[i], 0, i == 0)) return over(false); }
  over(true);
}
function stock(k) {
  const ids = k.p.map(q => q[0]), all = levels().flatMap(l => L[l]), have = {};
  for (const m of [...pit]) gone(m);
  if (G.solo && G.mode != 'balloon') { const solos = shuffle(all.concat(L[5]).filter((q, i, a) => !q.p.length && q != k && a.indexOf(q) == i)).slice(0, G.size - 1); for (const q of shuffle([k, ...solos])) spawnSolo(q); return; }
  ids.forEach((id, i) => spawn(id, rootOf(k, i)));
  // Decoys never look like a root of this kanji. Two clanmates per root come first, close to it in stroke count,
  // so a clan narrows the search without giving the answer.
  const out = new Set(ids.map(cls)), kin = shuffle([...new Set(all.flatMap(q => q.p.map(x => x[0])))]).filter(i => P[i].g), add = i => { if (i == null || out.has(cls(i)) || pit.length >= G.size) return; out.add(cls(i)); spawn(i); };
  for (let n = 0; n < 2; n++) k.p.forEach(([id], i) => { const near = kin.filter(j => P[j].t == P[id].t && !out.has(cls(j))).sort((x, y) => Math.abs(P[x].s.length - k.p[i][1].length) - Math.abs(P[y].s.length - k.p[i][1].length)); add(any(near.slice(0, 5))); });
  for (const i of kin) add(i);
}
// Kanji that are not built from two radicals stand in the pit as whole monsters.
const soloId = new Map();
function spawnSolo(q) { if (!soloId.has(q)) soloId.set(q, P.push({ g: q.k, n: q.w, t: Mon.clan(q), b: [8, 8, 101, 101], s: q.s, k: q }) - 1); return spawn(soloId.get(q)); }
window.__stock = k => { G.k = k; G.solo = !k.p.length; stock(k); };
window.__gattai = () => ({ DICT, lookup, say, yell, lastCard, study, nameIt, roots, menu, mine, ruby, rootOf, cls, setTts: t => { tts = t; t.onState(e => { if (e.state == 'speaking') onVoice?.(); }); }, hurl, same, foe, G, pit, P, L, S, toggle }); // for tests

async function wave(k, n, fresh) {
  if (G.boss || !k.p.length || n % 3) return balloonWave(k, n);
  Object.assign(G, { mode: 'fusion' });
  Object.assign(G, { k, solo: !k.p.length, need: Math.max(1, k.p.length), sel: [], gauge: 0, miss: 0, hint: 0, phase: 'intro' });
  const m = S.m[k.k]; G.isNew = !m && !G.boss; G.reveal = G.isNew && k.p.length ? 9 : 0;
  stock(k);
  $('wave').textContent = G.boss ? 'Boss ' + '●'.repeat(G.bossHP) : `Wave ${n} of ${G.queue.length}`; ask();
  if (fresh) { if (foe) town.s.remove(foe.g); foe = Mon.invader(k.k + n + Math.random(), G.boss); foe.size = G.boss ? 1.55 : 1; foe.g.position.set(3, 0, -14); town.s.add(foe.g); FX.roar(G.boss ? .6 : .9); }
  await wait(.45); G.phase = 'pick'; G.began = G.t;
  const r = await new Promise(res => G.done = res); return r;
}
/* ---------- balloon kanji: throw its roots at it, then call its true name ---------- */
const OW = [['いてっ！', 'Ow!'], ['ぐえっ！', 'Gueh!'], ['やめろ！', 'Stop it!'], ['そこはダメ！', 'Not there!'], ['ぎゃあ！', 'Gyaah!'], ['しぼむ〜！', 'I’m deflating!'], ['ひどい！', 'So mean!']];
const HA = [['くすぐったい！', 'That tickles!'], ['ハズレ〜！', 'Missed!'], ['ぷぷぷっ！', 'Pfft-hee!'], ['それ、だれ？', 'Who’s that?'], ['効かぬわ！', 'Feels like nothing!']];
const NOT = ['だれだよ！', 'ちがう名だ！', '呼んだ？ 呼んでない！'];
const BOAST = [w => `オレの${w}をなめるな！`, w => `${w}こそ最強！`, w => `${w}がこわいか？`, w => `${w}！${w}！${w}！`, w => `世界は${w}でできている！`], SHOUT = [w => `「${w}」と言ってみろ！`, w => `「${w}」！聞こえたか！`, w => `${w}〜〜〜！`];
let sayT = 0; const mine = (t, k) => t.split(k).join(`<i>${k}</i>`);
// The bubble widens for long phrases, then shrinks its text until it fits the arena, and stays long enough to read.
function say(html, d = 2.6, cls = '') {
  const e = $('say'); e.innerHTML = html; e.hidden = false; const n = e.textContent.length, room = $('arena').clientHeight - e.offsetTop - 34; d = Math.max(d, 1.6 + n * .16); e.className = cls + (n > 22 ? ' long' : '');
  for (let f = 1; f > .55; f -= .05) { e.style.setProperty('--f', f); if (e.offsetHeight <= room && [...e.children].every(c => c.scrollWidth <= c.clientWidth + 1)) break; }
  e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; sayT = d;
}
function sayStep(dt) { if (sayT > 0 && (sayT -= dt) <= 0) $('say').hidden = true; }
const squeal = t => { hush(); babble(t, foe?.pitch || 1.2); };
const crest = (t, cls = '') => `<i class="crest ${cls}" lang="ja" style="background:${Mon.FAM[t].i}">${Mon.FAM[t].k}</i>`;
function heckle() {
  const k = G.k, v = k.v[G.said++ % k.v.length], noun = /[一-龯々]$/.test(v[0]); G.talk = 8 + Math.random() * 3; let html, text, d;
  if (v[3] && G.said % 2 == 0) { html = `<p lang="ja">${mine(ruby(v[3][0]), k.k)}</p>`; text = plain(v[3][0]); d = 5; }
  else { const f = any(noun ? BOAST : SHOUT); const y = Mon.FAM[foe.clan].y; html = `<b lang="ja">${mine(esc(f(v[0])), k.k)}<br>${y}</b><em lang="ja">${esc(v[0])}＝${esc(v[1])}</em>`; text = f(v[1]) + y; d = 4; }
  voice(text, () => { if (G.phase != 'pick' || G.k != k) return hush(); foe.flap = 1; say(html, d); }, clamp(foe.pitch + .3, .5, 2));
}
function roots() {
  const k = G.k, hit = foe?.balloon ? foe.hits : [], groups = G.groups || [], col = i => { const j = groups.findIndex(a => a.includes(i)); return j >= 0 ? hit[j] : hit.length && hit.every(Boolean); };
  const open = S.spoil && G.isNew, clans = k.p.length ? k.p.map(q => P[q[0]].t) : groups.map(() => Mon.clan(k));
  $('asklabel').textContent = open ? 'New! True name' : G.isNew ? 'New!' : '';
  const kw = $('keyword'); kw.style.fontSize = ''; kw.textContent = open ? k.w : k.p.length ? 'Throw its roots!' : 'Pelt it!';
  $('target').className = $('sockets').className = G.need > (innerWidth < 430 ? 2 : 3) ? 'many' : ''; $('sockets').innerHTML = groups.map((q, i) => `<div class="sock ${hit[i] ? 'hit' : 'clan'}"><span lang="ja" style="--c:${Mon.FAM[clans[i]].i}">${hit[i] && k.p.length ? partSVG(rootOf(k, i), '#fff') : Mon.FAM[clans[i]].k}</span>${S.en && k.p.length && hit[i] ? esc(P[k.p[i][0]].n) : ''}</div>`).join('');
  const c = Mon.ink(k, k.p.length ? undefined : []); $('mini').innerHTML = `<svg viewBox="4 4 101 101" fill="none" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${k.k}">${k.s.map((d, i) => `<path stroke="${col(i) ? '#e23a26' : c[i].c}" d="${d}"/>`).join('')}</svg>`;
  for (let f = 32; f > 13 && (kw.scrollWidth > kw.clientWidth || kw.offsetHeight > f * 2.4); f -= 1.5) kw.style.fontSize = f + 'px';
}
async function balloonWave(k, n) {
  const m = S.m[k.k], N = Math.min(4, k.s.length), groups = k.p.length ? k.p.map(q => q[1]) : Array.from({ length: N }, (_, j) => k.s.map((_, i) => i).filter(i => i * N / k.s.length >= j && i * N / k.s.length < j + 1));
  if (foe) { town.s.remove(foe.g); foe.drop?.(); foe = null; }
  Object.assign(G, { mode: 'balloon', k, groups, solo: !k.p.length, need: groups.length, sel: [], gauge: 0, miss: 0, hint: 0, attacks: 0, landed: 0, said: rand(6), talk: 2, isNew: !m && !G.boss, phase: 'intro' });
  G.left = groups.map((_, i) => i); stock(k); $('app').dataset.mode = 'balloon';
  foe = Mon.balloon(k, groups, G.boss); foe.size = G.boss ? 1.25 : 1.1; foe.g.visible = false; town.s.add(foe.g); foe.g.position.set(1.8, 2.75, -2.6);
  $('wave').textContent = G.boss ? 'Boss ' + '●'.repeat(G.bossHP) : `Wave ${n} of ${G.queue.length}`; roots();
  // pumped up from nothing, one squeaky breath at a time
  foe.g.visible = true; for (let i = 1; i <= 4; i++) { const a = (i - 1) / 4, b = i / 4; FX.pump(i); await tween(.17, t => { const q = a + (b - a) * t; foe.puff = q * (1 + Math.sin(t * Math.PI) * .22); }, back); } foe.puff = 1; FX.squeak();
  { const f = Mon.FAM[foe.clan]; say(`<b lang="ja">${f.y}</b><em>${crest(foe.clan)}</em>`, 1.8); squeal(f.y); if (f.p < 1) FX.roar(.8 + f.p); }
  G.phase = 'pick'; const r = await new Promise(res => G.done = res); $('app').dataset.mode = ''; return r;
}
function balloonHelp() { const seen = new Set(); for (const i of G.left) { const m = G.solo ? null : pit.find(p => !p.fly && !seen.has(p) && same(p.id, G.k.p[i][0])); if (m) { seen.add(m); m.cue = true; m.hop = 0; } } }
const same = (a, b) => cls(a) == cls(b);
async function hurl(m) {
  if (!G.left.length) return; const at = G.solo ? 0 : G.left.findIndex(i => same(m.id, G.k.p[i][0])), i = at < 0 ? -1 : G.left.splice(at, 1)[0], f = foe, p = m.look; m.fly = true; FX.tap(G.need - G.left.length); pop(m.x, m.y + m.r, (p.g || '…') + '！');
  const x0 = m.x, y0 = m.y, side = (m.x / B.width - .5) * 6; await tween(.2, t => { m.y = y0 + (B.height + m.r * 2 - y0) * t * t; m.x = x0; m.s = 1 + t * .2; }); gone(m);
  const ammo = Mon.radical(p); ammo.name.visible = false; town.s.add(ammo.g); const from = new T.Vector3(side, -.4, 8.4), to = new T.Vector3();
  await tween(.3, t => { target(f, i, to); ammo.g.position.lerpVectors(from, to, t); ammo.g.position.y += Math.sin(t * Math.PI) * 1.6; ammo.g.rotation.z = t * 9; ammo.g.scale.setScalar(1 - t * .45); });
  if (i >= 0) {
    f.hurt(i); f.squash = 1; FX.ouch(); shake = .45; burst3(to, 12, [0xffffff, f.base, 0xffd21f], 4, .16); G.combo++; G.top = Math.max(G.top, G.combo); G.score += Math.round(50 * Math.min(5, G.combo) * (G.hint ? .5 : 1)); hud(); const o = any(OW); say(`<b lang="ja">${o[0]}</b><em>${o[1]}</em>`, 1.5, 'ow'); squeal(o[0]); G.talk = Math.max(G.talk, 2.5);
    roots(); if (G.solo) pit.length < 5 && spawn(any(any(L[5].filter(q => q.p.length)).p)[0]);
  } else {
    G.miss++; G.combo = 0; hud(); FX.giggle(); f.laugh = 1.1; G.gauge = Math.min(.97, G.gauge + .1); const o = any(HA); say(`<b lang="ja">${o[0]}</b><em>${o[1]}</em>`, 1.6); squeal(o[0]); G.talk = Math.max(G.talk, 2.5);
  }
  const back0 = ammo.g.position.clone(); tween(.5, t => { ammo.g.position.set(back0.x - t * 5, back0.y + Math.sin(t * 2.6) * 2.4 - t * 3, back0.z + t * 2); ammo.g.rotation.z = 9 + t * 14; }).then(() => { town.s.remove(ammo.g); Mon.drop(ammo.g); });
  if (i < 0) { await wait(.5); if (G.phase == 'pick' && pit.length < G.size) { spawn(m.id, m.look); if (G.miss >= 2) balloonHelp(); } return; }
  if (++G.landed == G.need) { while (G.phase != 'pick') await wait(.1); nameIt(); }
}
function target(f, i, v) { if (i >= 0) { const b = new T.Box3().setFromObject(f.parts[i]); b.getCenter(v); v.z += .5; } else { v.copy(f.g.position); v.z += .6; } }
// Rivals for its name come first from kanji that share one of its roots.
function rivals(k) {
  const all = shuffle(Object.values(L).flat()), ids = new Set(k.p.map(q => q[0])), a = all.filter(q => q.p.some(x => ids.has(x[0]))).slice(0, 2), r = []; for (const q of [...a, ...all]) if (r.length < 3 && q.w != k.w && !r.includes(q.w)) r.push(q.w); return r;
}
function nameIt() {
  const k = G.k; G.phase = 'name'; G.skip = false; foe.dizzy = 3; say('<b lang="ja">オ、オレの名を…</b><em>D-don’t say my name…</em>', 3); squeal('オレの名を、言うな！');
  $('card').innerHTML = `${kanjiSVG(k)}<div><b>Its true name?</b><div class="parts">${k.p.length ? recipe(k) : '<span>one single shape</span>'}</div></div>`; $('q').innerHTML = ''; $('opts').innerHTML = shuffle([k.w, ...rivals(k)]).map(o => `<button>${esc(o)}</button>`).join(''); $('quiz').className = 'name'; $('qt').firstElementChild.style.transform = 'scaleX(0)'; $('quiz').hidden = false; $('quiz').scrollTop = 0;
  for (const b of $('opts').children) b.onclick = () => {
    if (G.phase != 'name' || G.paused) return; if (b.textContent == k.w) { b.className = 'ok'; for (const q of $('opts').children) q.disabled = true; finish(k); return; }
    b.disabled = true; b.className = 'no'; G.miss++; G.combo = 0; hud(); FX.giggle(); foe.laugh = 1.2; G.gauge = Math.min(.97, G.gauge + .15); const o = any(NOT); say(`<b lang="ja">${o}</b><em>“${esc(b.textContent)}”? Wrong name!</em>`, 1.8); squeal(o);
  };
}
// The shouted name: long ones break in two lines, and all of them are measured to fit.
function yell(w) {
  const e = $('blast'), t = w.toUpperCase() + '!', gaps = [...t].flatMap((c, i) => c == ' ' ? [i] : []), at = t.length > 9 && gaps.length ? gaps.sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2))[0] : -1;
  e.innerHTML = `<span>${at < 0 ? esc(t) : esc(t.slice(0, at)) + '<br>' + esc(t.slice(at + 1))}</span>`; e.style.transform = ''; e.hidden = false;
  for (let f = 120; f > 16; f -= 4) { e.style.fontSize = f + 'px'; if (e.firstChild.offsetWidth < e.clientWidth * .84 && e.firstChild.offsetHeight < e.clientHeight * .7) break; }
}
const lastCard = (k, v) => { $('card').innerHTML = `${kanjiSVG(k)}<div><b>${esc(k.w)}</b><div class="parts">${recipe(k)}</div></div>`; fit($('card').querySelector('b'), 23); $('q').innerHTML = `Its last word${lookup(v[0], 'w', 'on')}<span><span lang="ja">${esc(v[1])}</span>, ${esc(v[2])}</span>`; $('opts').innerHTML = `<p class="last">${v[3] ? `“${esc(v[3][1])}”` : ''}<small>Tap to let it fly</small></p>`; };
async function finish(k) {
  G.phase = 'blast'; const clean = !G.miss && !G.hint && !G.attacks, f = foe; $('say').hidden = true; G.combo++; G.top = Math.max(G.top, G.combo); G.score += Math.round((200 + 200 * (1 - G.gauge)) * Math.min(5, G.combo) * (clean ? 1 : .5)); mark(k, clean);
  const v = any(k.v.filter(q => q[3]).length ? k.v.filter(q => q[3]) : k.v), s = v[3];
  // Its last words are asked for now, so the voice is ready when the blast is over.
  const cry = s ? '' : `${v[0]}…${v[0]}さえあれば…！`, told = line(s ? plain(s[0]) : `${v[1]}…${v[1]}さえあれば…`, () => say(s ? `<p lang="ja">${mine(ruby(s[0]), k.k)}</p>` : `<b lang="ja">${mine(esc(cry), k.k)}</b>`, 99, 'bye'), 1);
  const e = $('blast'); yell(k.w); FX.roar(.8); FX.beam();
  await tween(.62, t => { const a = Math.min(1, t * 2.2), z = Math.max(0, t * 2.4 - 1.4); e.style.transform = `translate(${z * 22}%,${(1 - back(a)) * 160 - z * 4}%) rotate(${-7 + z * 9}deg) scale(${.5 + a * .6 - z * .75})`; }); e.hidden = true;
  f.ko(); f.squash = 1.6; FX.boom(); shake = 1.1; burst3(f.g.position.clone().add(new T.Vector3(0, 0, 1)), 40, [0xffffff, 0xffd21f, f.base, 0xe23a26], 7, .24); hud();
  lastCard(k, v);
  await told; G.phase = 'shout'; G.skip = false; await hold(s ? 5 : 3.5);
  // the knot comes loose
  G.phase = 'bye'; hush(); $('say').hidden = true; f.free = 1; FX.raspberry(1.25); const p0 = f.g.position.clone(), w = 5 + Math.random() * 3, dir = Math.random() < .5 ? -1 : 1;
  await tween(1.25, t => { f.g.position.set(p0.x + dir * Math.sin(t * w * 2) * 3.4 * (.3 + t), p0.y + Math.cos(t * w * 2.6) * 1.9 * t + t * 1.4, p0.z + Math.sin(t * w) * 2); f.g.rotation.z = dir * t * 21; f.puff = 1 - t * .8; });
  FX.pop(); burst3(f.g.position, 34, [f.base, 0xff4a4a, 0xffd21f, 0xffffff], 7, .17); shake = .4; town.s.remove(f.g); f.drop(); if (foe == f) foe = null; $('quiz').hidden = true; $('quiz').className = ''; FX.good(); await wait(.3); G.done(true);
}
function balloonStep(dt) {
  if (foe.free || G.phase == 'hurt') return; const g = clamp(G.gauge, 0, 1), q = 1 - Math.exp(-dt * 4), p = foe.g.position; p.z += (-2.6 + g * 4 - p.z) * q; p.x += (1.8 - g * .6 + Math.sin(G.t * .9 + foe.t) * .25 - p.x) * q; p.y += (2.75 - p.y) * q; foe.g.scale.setScalar(foe.size * (1 + g * .12));
}
function wobble(dt) {
  const f = foe, t = f.t += dt * (f.laugh > 0 ? 2.2 : 1), h = f.hits.filter(Boolean).length / f.hits.length; f.laugh = Math.max(0, (f.laugh || 0) - dt); f.squash = Math.max(0, (f.squash || 0) - dt * 3); f.flap = Math.max(0, f.flap - dt * .8); f.dizzy = Math.max(0, f.dizzy - dt);
  if (f.flashT > 0 && (f.flashT -= dt) <= 0) f.settle(f.flash); else if (!(f.flashT > 0) && f.hits.some(Boolean) && f.dizzy < 90) f.hits.forEach((v, i) => v && f.settle(i));
  const s = Math.sin(f.squash * 9) * f.squash * .3, breathe = Math.sin(t * 3) * .025, u = f.puff ?? 1; f.b.scale.set(u * (1 + s + breathe), u * (1 - s - breathe + (f.laugh > 0 ? Math.sin(t * 22) * .05 : 0)), u);
  f.b.position.y = f.move == 'hop' ? Math.abs(Math.sin(t * 4)) * .4 - .2 : Math.sin(t * 2.4) * .18; f.b.rotation.z = Math.sin(t * (f.move == 'sway' ? 2.6 : 1.7)) * (.05 + h * .05) + (f.dizzy > 0 ? Math.sin(t * 7) * .06 : 0); const turn = f.move == 'spin' && t % 6 > 5.2 ? (t % 6 - 5.2) / .8 * Math.PI * 2 : 0; f.b.rotation.y = -.14 + Math.sin(t * 1.3) * .16 + turn;
  f.head.rotation.z = Math.sin(t * 3.1) * .16 + (f.laugh > 0 ? Math.sin(t * 14) * .15 : 0); f.arms.forEach((a, i) => a.rotation.z = Math.sin(t * (4 + f.flap * 8) + i * 2.4) * (.3 + f.flap * .5)); f.legs.forEach((a, i) => a.rotation.x = Math.sin(t * 5 + i * Math.PI) * .45);
  const open = f.laugh > 0 ? .2 + Math.sin(t * 20) * .07 : sayT > 0 ? .1 + Math.abs(Math.sin(t * 13)) * .1 : .05; f.mouth.scale.y = open; f.eyes.forEach((e, i) => { const p = e.userData.pupil; p.position.x = f.dizzy > 0 ? Math.cos(t * 9 + i * 2) * .1 : -.06 + Math.sin(t * .8) * .07; p.position.y = f.dizzy > 0 ? Math.sin(t * 9 + i * 2) * .1 : -.03; e.scale.y = t % 3.7 < .12 ? .12 : 1; });
}
function mark(k, ok) { const m = S.m[k.k] ||= [0, 0, 0]; m[1]++; m[2] = ok ? 0 : 1; m[0] = clamp(m[0] + (ok ? 1 : -1), 0, 3); const l = G.log.get(k); G.log.set(k, { ok: ok && (!l || l.ok) }); }

async function judge() {
  const sel = G.sel, ids = sel.map(m => m.id), k = G.k; let hit = G.solo ? P[ids[0]].k == k : sig(ids) == sig(k.p.map(q => q[0])), wild = null;
  await wait(.22);
  if (!hit && !G.solo) wild = Object.values(L).flat().find(q => q.p.length && sig(q.p.map(x => x[0])) == sig(ids));
  if (!hit && !wild) {
    G.combo = 0; G.miss++; FX.bad(); hud(); G.gauge = Math.min(.97, G.gauge + .14); shake = .25; const c = sel.reduce((s, m) => s + m.x, 0) / sel.length;
    sel.forEach(m => { m.sel = false; m.vx = (m.x - c || Math.random() - .5) * 6 + (Math.random() - .5) * 500; m.vy = 500; }); pop(c, B.height * .5, 'ちがう！ No fusion');
    if (G.solo && P[ids[0]].k) pop(c, B.height * .3, `${P[ids[0]].g} is ${P[ids[0]].n}`);
    G.sel = []; if (G.miss >= 2) help(); sockets(); G.phase = 'pick'; return;
  }
  G.phase = 'fuse'; FX.fuse(); const tx = B.width / 2, ty = B.height * .6, from = sel.map(m => [m.x, m.y]); sel.forEach(m => m.fly = true);
  await tween(.42, t => sel.forEach((m, i) => { const a = i / sel.length * 6.28 + t * 7, d = (1 - t) * rad * 1.5; m.x = from[i][0] + (tx + Math.cos(a) * d - from[i][0]) * Math.min(1, t * 1.7); m.y = from[i][1] + (ty + Math.sin(a) * d - from[i][1]) * Math.min(1, t * 1.7); m.s = 1 + t * .4; }), t => t * t);
  sel.forEach(gone); G.sel = [];
  if (hit) await strike(k); else await wildFusion(wild);
}
async function summon(k) {
  if (hero) { town.s.remove(hero.g); Mon.drop(hero.g); } hero = Mon.kaiju(k, P); hero.g.scale.setScalar(1.55); hero.g.rotation.y = .28; town.s.add(hero.g);
  banner('合体！', 'Gattai!'); await tween(.32, t => hero.g.position.set(-2.3, 13 - 11.1 * t, 1), t => t * t); FX.slam(); shake = .5; burst3(new T.Vector3(-2.3, .3, 1.5), 14, [0xffe0a0, 0xc9825a], 4);
  await tween(.3, t => { hero.b.scale.set(1.35 - .35 * t, .6 + .4 * t, 1.35 - .35 * t); }, back); $('banner').hidden = true;
}
async function beam(kill) {
  const a = new T.Vector3(-1.6, 2.6, 2.2), b = foe.g.position.clone().add(new T.Vector3(0, 1.8 * foe.g.scale.y, .6)), len = a.distanceTo(b), g = new T.Group(), col = [0xffffff, 0xffd21f, 0xff6a1a], ms = col.map((c, i) => { const m = new T.Mesh(Mon.cyl, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 1 - i * .25, depthWrite: false })); g.add(m); return m; });
  g.position.copy(a.clone().add(b).multiplyScalar(.5)); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); town.s.add(g); FX.beam();
  await tween(.55, t => { const w = Math.sin(t * Math.PI) * (kill ? .42 : .2); ms.forEach((m, i) => m.scale.set(w * (1 + i * .6) * (1 + Math.random() * .25), len, w * (1 + i * .6))); foe.b.position.x = Math.random() * .3; hero.g.position.x = -2.3 - t * .25; shake = Math.max(shake, .25); });
  town.s.remove(g); foe.b.position.x = 0;
}
function foeOut(kill) {
  const f = foe; if (kill) { foe = null; FX.boom(); shake = 1; burst3(f.g.position.clone().add(new T.Vector3(0, 2, .5)), 60, [0xffd21f, 0xff6a1a, 0xffffff, 0xe8468a, 0x4a2a6b], 8, .3); town.s.remove(f.g); }
  else { foe = null; const x = f.g.position.x, z = f.g.position.z; tween(1.1, t => f.g.position.set(x + t * 5, Math.abs(Math.sin(t * 14)) * .5, z - t * 16)).then(() => town.s.remove(f.g)); }
}
async function strike(k) {
  const helped = G.hint || G.miss, clean = !helped, quick = Math.max(0, 1 - G.gauge); G.combo++; G.top = Math.max(G.top, G.combo); const mult = Math.min(5, G.combo);
  G.score += Math.round((100 + quick * 100) * mult * (helped ? .5 : 1)); hud(); await summon(k); FX.roar(1.2);
  const right = await quiz(k); if (right) { G.score += 100 * mult; hud(); } mark(k, clean && right);
  const v = G.word, c = any(CRY); const cry = [c[0].replace('{w}', v[0]), v[1], c[1].replace('{m}', v[2])]; shout(...cry, null, !right); babble(c[0].replace('{w}', v[1]), .5);
  const said = v[3], told = said && line(plain(said[0]), () => { shout(...cry, said, !right); G.skip = false; }, 1.5);
  if (!right) { G.combo = 0; hud(); } const last = !G.boss || G.bossHP <= 1;
  await beam(right); if (last) foeOut(right || G.boss); else { FX.boom(); shake = .7; burst3(foe.g.position.clone().add(new T.Vector3(0, 2, 1)), 22, [0xffd21f, 0xff6a1a], 6); G.gauge = 0; }
  if (right) FX.good(); G.skip = false; if (said) { await told; await hold(right ? 4.2 : 5.5); } else await hold(right ? 2 : 4);
  $('burst').hidden = $('quiz').hidden = true; const h = hero; hero = null; tween(.35, t => h.g.position.y = 1.9 + t * 12, t => t * t).then(() => { town.s.remove(h.g); Mon.drop(h.g); }); await wait(.2); G.done(true);
}
const hold = async d => { for (let t = 0; t < d && !G.skip; t += .1) await wait(.1); };
addEventListener('pointerdown', e => { if (G && G.phase == 'shout' && !e.target.closest('button,a')) G.skip = true; });
async function wildFusion(k) {
  G.wild++; G.score += 150 * Math.max(1, G.combo); G.gauge = Math.max(0, G.gauge - .45); hud(); await summon(k); banner('珍合体', `Wild fusion: ${esc(k.k)} ${esc(k.w)}! +150`); const v = k.v[0]; babble(v[1], .6); FX.roar(1.4); await beam(false); await wait(1.1); $('banner').hidden = true; const h = hero; hero = null; town.s.remove(h.g); Mon.drop(h.g); stock(G.k); sockets(); G.phase = 'pick';
}
function shout(a, read, en, s, bad) {
  const n = 22, pts = []; for (let i = 0; i < n * 2; i++) { const t = i / n * Math.PI, q = i % 2 ? .83 + Math.random() * .05 : .97 + Math.random() * .08; pts.push(`${200 + Math.cos(t) * 200 * q} ${120 + Math.sin(t) * 120 * q}`); }
  const e = $('burst'); e.querySelector('path').setAttribute('d', 'M' + pts.join('L') + 'Z'); e.className = (bad ? 'wrong ' : '') + (s ? '' : 'small'); e.hidden = false; e.style.animation = 'none'; e.offsetWidth; e.style.animation = '';
  $('cry').innerHTML = `<b lang="ja" style="--n:${[...a].length}">${esc(a)}</b><em lang="ja">${esc(read)}</em><em>${esc(en)}</em>${s ? `<p lang="ja">${ruby(s[0])}<span lang="en">${esc(s[1])}</span></p>` : ''}`; G.phase = 'shout';
}
// The fused kaiju picks a word that contains its own kanji; the player supplies the meaning or the reading.
function quiz(k) {
  const v = G.word = any(k.v), byRead = /[一-龯々]/.test(v[0]) && Math.random() < .35, i = byRead ? 1 : 2, all = levels().flatMap(l => L[l]).concat(L[5]), tail = (v[0].match(/[ぁ-ん]+$/) || [''])[0];
  const bad = new Set(); for (let t = 0; t < 900 && bad.size < 2; t++) { const q = any(any(all).v), good = t > 600 || (byRead ? q[1].endsWith(tail) && Math.abs(q[1].length - v[1].length) < 2 : true); if (good && q[i] != v[i] && q[0] != v[0]) bad.add(q[i]); }
  $('card').innerHTML = `${kanjiSVG(k, 'draw')}<div><b>${esc(k.w)}</b><div class="parts">${recipe(k)}</div></div>`;
  $('q').innerHTML = byRead ? `How does it shout this?<b lang="ja">${esc(v[0])}</b>${esc(v[2])}` : `Its battle cry means…<b lang="ja">${esc(v[0])}</b>`;
  $('opts').innerHTML = shuffle([v[i], ...bad]).map(o => `<button>${esc(o)}</button>`).join(''); $('quiz').className = ''; $('quiz').hidden = false; $('quiz').scrollTop = 0; G.phase = 'quiz'; G.qt = G.qmax = SPEED[S.speed].w;
  return new Promise(res => { let done = 0; const end = b => { if (done) return; done = 1; G.phase = 'hit'; G.qend = null; for (const q of $('opts').children) { q.disabled = true; if (q.textContent == v[i]) q.className = 'ok'; else if (q == b) q.className = 'no'; } const ok = !!b && b.textContent == v[i]; ok ? FX.tap(4) : FX.bad(); res(ok); }; G.qend = () => end(null); for (const b of $('opts').children) b.onclick = () => end(b); });
}
function help() { G.reveal = 9; if (G.mode == 'balloon') return balloonHelp(); if (G.solo) { const m = pit.find(p => P[p.id].k == G.k); if (m) m.cue = true; } else { const used = new Set(); for (const q of G.k.p) { const m = pit.find(p => p.id == q[0] && !used.has(p)); if (m) { used.add(m); m.cue = true; m.hop = 0; } } } }
$('hint').onclick = () => { if (!G || G.phase != 'pick' || G.paused) return; if (G.mode == 'balloon') { G.hint = 1; balloonHelp(); return; } if (G.k.p.length && !G.reveal) G.reveal = 9; else { G.hint = 1; help(); } if (!G.isNew) G.hint = 1; sockets(); };
async function attacked() {
  const was = G.phase;   G.phase = 'hurt'; G.combo = 0; G.miss++; G.lives--; hud(); FX.roar(.7); const f = foe, z = f.g.position.z; if (f.balloon) { const a = f.g.position.clone(), to = new T.Vector3(town.homes[G.lives].position.x, 1.9, 4.2); say('<b lang="ja">どすこーい！</b><em>Belly flop!</em>', 1.8); squeal('どすこーい！'); await tween(.5, t => { f.g.position.lerpVectors(a, to, t); f.g.position.y += Math.sin(t * Math.PI) * 2.6; f.g.rotation.z = Math.sin(t * Math.PI) * -1.2; }); f.squash = 1.6; } else await tween(.25, t => f.g.position.z = z + t * 1.2, out); FX.boom(); shake = 1; const h = town.homes[G.lives]; burst3(h.position.clone().add(new T.Vector3(0, .6, 0)), 26, [0xff6a1a, 0x5b2a4a, 0xffd21f], 5); tween(.6, t => { h.rotation.z = t * 1.1; h.position.y = -t * 1.6; }).then(() => h.visible = false);
  await wait(.7); G.attacks++; if (G.lives <= 0) { G.log.set(G.k, { ok: false }); mark(G.k, false); G.done(false); return; }
  G.gauge = 0; G.sel.forEach(m => m.sel = false); G.sel = []; help(); sockets(); G.phase = was;
}
function over(win) {
  const g = G; g.phase = 'over'; g.paused = true; $('quiz').hidden = $('burst').hidden = $('banner').hidden = true; if (win) g.score += g.lives * 200; hud();
  const key = S.lv + '-' + S.speed, best = S.best[key] || 0; S.best[key] = Math.max(best, g.score); save(1); const ok = [...g.log.values()].filter(v => v.ok).length, n = g.log.size, rank = !win ? 'D' : ok == n && g.lives == 5 ? 'S' : ok >= n * .8 ? 'A' : ok >= n * .5 ? 'B' : 'C', miss = [...g.log].filter(([, v]) => !v.ok).map(([k]) => k);
  if (win) FX.good(); else FX.roar(.5);
  $('sheetbox').innerHTML = `<div class="rank"><b>${rank}</b><div><strong>${g.score.toLocaleString('en')}</strong>${g.score > best ? 'New best' : 'Best ' + best.toLocaleString('en')}<br>${win ? 'The city stands.' : 'The city fell.'} Longest chain ×${g.top}${g.wild ? `, ${g.wild} wild` : ''}</div></div><div class="got">${[...g.log].map(([k, v], i) => `<button data-i="${i}" class="${v.ok ? '' : 'bad'}">${kanjiSVG(k)}${esc(k.w)}</button>`).join('')}</div>${miss.length ? '<p style="margin:8px 0 0;font-size:14px">Blue ones slipped away. Tap any to study it.</p>' : ''}<div class="acts"><button class="main" id="again">Next bout</button>${miss.length ? '<button id="retry">Fight the missed</button>' : ''}<button id="home">Menu</button></div>`;
  const ks = [...g.log.keys()], html = $('sheetbox'); $('sheet').hidden = false; const wire = () => { html.querySelectorAll('.got button').forEach(b => b.onclick = () => { const keep = html.innerHTML; study(ks[b.dataset.i], () => { html.innerHTML = keep; wire(); }); }); $('again').onclick = () => start(); if ($('retry')) $('retry').onclick = () => start(miss); $('home').onclick = toMenu; }; wire();
}
function study(k, close) {
  const h = $('sheetbox'), f = a => a.map(esc).join('、'); h.innerHTML = `<div class="big">${kanjiSVG(k, 'draw')}<div><h2>${esc(k.w)}</h2><div class="parts">${recipe(k)}</div><div style="font-size:15px;margin-top:6px" lang="ja">${f([...new Set(k.r[0])])}<br>${f([...new Set(k.r[1])])}</div>${lookup(k.k, 'k')}</div></div><ul class="words">${k.v.map((v, i) => `<li>${lookup(v[0], 'w')}<span lang="ja">${esc(v[1])}</span><br>${esc(v[2])}${v[3] ? `<p lang="ja">${ruby(v[3][0])}<small lang="en">${esc(v[3][1])}</small></p>` : ''}</li>`).join('')}</ul><div class="acts"><button id="shoutit">Make it shout</button><button class="main" id="shut">Close</button></div>`;
  h.scrollTop = 0; $('sheet').hidden = false; fit(h.querySelector('h2'), 28); $('shoutit').onclick = () => { audio(); FX.roar(1.1); voice(k.v.map(v => v[1]).join('！') + '！', undefined, .7); }; $('shut').onclick = close;
}
function pause(on) { if (!G || G.phase == 'over' || G.paused == on) return; G.paused = on; $('sheet').hidden = !on; if (on) { hush(); $('sheetbox').innerHTML = `<h2>Paused</h2><p>Living kanji: throw the roots it is made of, then call its true name. Each part wears the colour and crest of its root’s clan, so look for that clan below. Big invaders: fuse the roots that build the keyword, then answer the battle cry.</p><div class="acts"><button class="main" id="go">Resume</button><button id="snd"></button><button id="vce"></button><button id="home">Quit to menu</button></div>`; const lab = () => { $('snd').textContent = 'Sound ' + (S.sound ? 'on' : 'off'); $('vce').textContent = 'Voice ' + (S.voice ? 'on' : 'off'); }; lab(); $('snd').onclick = () => { S.sound = !S.sound; save(); lab(); }; $('vce').onclick = () => { S.voice = !S.voice; save(); lab(); }; $('go').onclick = () => pause(false); $('home').onclick = toMenu; } }
$('pause').onclick = () => pause(true); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G) pause(true); AC?.suspend(); } else AC?.resume(); });
addEventListener('keydown', e => { if (e.key == 'Escape') { if (!$('dex').hidden) $('dex').hidden = true; else if (G) pause(!G.paused); } else if (G?.phase == 'quiz' && !G.paused && '123'.includes(e.key)) $('opts').children[e.key - 1]?.click(); else if (G?.phase == 'shout' && e.key == ' ') G.skip = true; });

/* ---------- menu and kaiju book ---------- */
const LV = [[5, 'N5'], [4, 'N4'], [3, 'N3'], [2, 'N2'], [1, 'N1'], [0, 'All']];
const levelOf = {}; const mastered = l => Object.keys(S.m).filter(k => S.m[k][0] >= 3 && (!l || levelOf[k] == l)).length;
function seg(id, opts, cur, set) { $(id).innerHTML = opts.map(([v, t]) => `<button role="radio" data-v="${v}" aria-checked="${v == cur}">${t}</button>`).join(''); for (const b of $(id).children) b.onclick = () => { set(b.dataset.v); save(); menu(); }; }
function menu() {
  for (const l in L) for (const k of L[l]) levelOf[k.k] = l;
  seg('levels', LV.map(([v, t]) => [v, `${t}<small>${COUNT[v]}</small><i style="--p:${mastered(v) / COUNT[v] * 100}%"></i>`]), S.lv, v => { S.lv = +v; load(+v || 5).then(menu).catch(() => { }); });
  seg('pool', [['top', S.lv ? 'Top 100' : 'Top 200'], ['all', 'All'], ['weak', 'My weak ones']], S.pool, v => S.pool = v); seg('speed', SPEED.map((s, i) => [i, s.n]), S.speed, v => S.speed = +v);
}
function options() {
  const pick = (t, h) => `<h3>${h}</h3><div class="seg five" role="radiogroup" aria-label="${h}">${Object.entries(DICT[t]).map(([id, d]) => `<button role="radio" data-t="${t}" data-d="${id}" aria-checked="${d == dict(t)}">${d[0]}</button>`).join('')}</div><p class="hint" id="hint-${t}">${dict(t)[2]}</p>`;
  $('sheetbox').innerHTML = `<h2>Options</h2><div class="opt">${[['voice', 'Voice', 'Enemies say their phrases aloud'], ['sound', 'Sound', 'Music, cries and explosions'], ['spoil', 'Show new names', 'Reveal the true name of a kanji you have never met'], ['en', 'English roots', 'Add Heisig-style nicknames to the roots']].map(([id, t, d]) => `<button data-o="${id}" role="switch" aria-checked="${!!S[id]}"><span><b>${t}</b>${d}</span><i></i></button>`).join('')}</div>
${pick('k', 'Look up kanji in')}${pick('w', 'Look up words in')}
<div class="promo"><h3>Get Akebi for Android</h3><p>A free Japanese dictionary that works offline, with example sentences, stroke order and handwriting search. Tap any word marked Akebi in the game, then choose Akebi in the share menu.</p><a class="go" href="${PLAY}" target="_blank" rel="noopener">Get Akebi on Google Play</a><small>Akebi is made by Craxic. Gattai! is not connected to it.</small></div>
<div class="acts"><button class="main" id="shut">Close</button></div>`;
  $('sheetbox').scrollTop = 0; $('sheet').hidden = false; $('sheetbox').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const id = b.dataset.o; S[id] = !S[id]; save(); b.setAttribute('aria-checked', S[id]); if (id == 'voice' && !S.voice) hush(); }); $('shut').onclick = () => { $('sheet').hidden = true; };
  $('sheetbox').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { S[b.dataset.t + 'd'] = b.dataset.d; save(); for (const q of b.parentNode.children) q.setAttribute('aria-checked', q == b); $('hint-' + b.dataset.t).textContent = dict(b.dataset.t)[2]; });
}
$('openopt').onclick = options;
function toMenu() { quit(); $('sheet').hidden = true; $('app').dataset.screen = 'menu'; $('menu').hidden = false; menu(); layout(); parade(); }
$('start').onclick = () => start(); let dexLv = 5;
$('opendex').onclick = () => { dexLv = S.lv || 5; $('dex').hidden = false; dex(); }; $('dexclose').onclick = () => { $('dex').hidden = true; };
async function dex() {
  $('dextabs').innerHTML = [...LV.slice(0, 5), [9, 'Clans']].map(([v, t]) => `<button data-v="${v}" aria-checked="${v == dexLv}" role="radio">${t}</button>`).join(''); for (const b of $('dextabs').children) b.onclick = () => { dexLv = +b.dataset.v; dex(); };
  const l = dexLv; $('grid').className = l == 9 ? 'clans' : ''; if (l == 9) return clans(); if (!L[l]) { $('grid').textContent = 'Loading…'; try { await load(l); } catch { $('grid').textContent = 'Could not load this level. Tap the tab to try again.'; return; } menu(); if (l != dexLv) return; }
  const c = [0, 0, 0, 0]; for (const k of L[l]) c[S.m[k.k]?.[0] || 0]++; const seen = L[l].filter(k => S.m[k.k]).length;
  $('dexinfo').textContent = `${seen} of ${L[l].length} met, ${c[3]} mastered. Win a kanji cleanly three times to turn it red. A blue edge means you missed it last time. Most common first.`;
  $('grid').innerHTML = L[l].map((k, i) => `<button lang="ja" data-i="${i}" aria-label="${k.k} ${esc(k.w)}" class="s${S.m[k.k]?.[0] || 0} ${S.m[k.k]?.[2] ? 'bad' : ''}">${k.k}</button>`).join('');
  $('grid').onclick = e => { const b = e.target.closest('button'); if (b) study(L[l][b.dataset.i], () => { $('sheet').hidden = true; }); };
}
// The clans page: every root grouped by clan, the ones used by most kanji first.
async function clans() {
  $('dexinfo').textContent = 'Every root belongs to one of 13 clans, by what its name means. Its colour, markings and hat show the clan.'; $('grid').onclick = null; $('grid').textContent = 'Loading…';
  try { await Promise.all([5, 4, 3, 2, 1].map(load)); } catch { $('grid').textContent = 'Could not load the clans. Tap the tab to try again.'; return; } if (dexLv != 9) return;
  const n = {}; for (const k of Object.values(L).flat()) for (const q of k.p) n[q[0]] = (n[q[0]] || 0) + 1;
  $('grid').innerHTML = Object.entries(Mon.FAM).map(([t, f]) => { const a = P.map((p, i) => [p, n[i] || 0]).filter(([p, c]) => p.t == t && c && p.g && !p.k).sort((x, y) => y[1] - x[1]); return `<details data-t="${t}" style="--c:${f.i}"><summary>${crest(t, 'xl')}<span><b>${f.n}</b><span lang="ja">${f.y}</span> ${f.e}</span><small>${a.length} roots</small></summary><div></div></details>`; }).join('');
  $('grid').querySelectorAll('details').forEach(d => d.ontoggle = () => { const e = d.lastElementChild; if (!d.open || e.innerHTML) return; e.innerHTML = P.map((p, i) => [p, n[i] || 0]).filter(([p, c]) => p.t == d.dataset.t && c && p.g && !p.k).sort((x, y) => y[1] - x[1]).map(([p]) => `<figure>${partSVG(p, Mon.FAM[p.t].i)}${S.en ? `<figcaption>${esc(p.n)}</figcaption>` : ''}</figure>`).join(''); });
}
let demo = null, demoT = 0;
function parade() { if (!L[5] || !P || G) return; clearStage(); const k = any(L[5].filter(q => q.p.length > 1)); hero = Mon.kaiju(k, P); hero.g.scale.setScalar(1.6); hero.g.position.set(-1.9, 1.95, 1); hero.g.rotation.y = .25; town.s.add(hero.g); const e = any(L[5].filter(q => q.p.length > 1 && q != k)); foe = Mon.balloon(e, e.p.map(q => q[1]), 0); foe.g.position.set(2.2, cam.aspect < 1.1 ? 1.9 : 3, cam.aspect < 1.1 ? -4 : -1.5); town.s.add(foe.g); foe.size = 1; demoT = 6; }

/* ---------- frame ---------- */
let last = 0, clock = 0;
function step(dt) {
  if (G && !G.paused) {
    G.t += dt; for (const w of [...tw]) { w.t += dt; w.f(Math.min(1, w.t / w.d)); if (w.t >= w.d) { tw = tw.filter(q => q != w); w.r(); } if (!G) return; }
    if (G.phase == 'pick' || G.phase == 'name') { G.gauge += dt / (SPEED[S.speed].g * (G.isNew ? 1.4 : 1) * (G.phase == 'name' ? 1.5 : 1)); if (G.mode == 'balloon' && G.phase == 'pick' && (G.talk -= dt) < 0) heckle(); if (G.gauge >= 1) attacked(); }
    if (G.phase == 'quiz') { G.qt -= dt; $('qt').firstElementChild.style.transform = `scaleX(${Math.max(0, G.qt / G.qmax)})`; if (G.qt <= 0) G.qend?.(); }
    popStep(dt); $('gauge').firstElementChild.style.transform = `scaleX(${clamp(G.gauge, 0, 1)})`; if (B) physics(Math.min(dt, .033));
    sayStep(dt);
    if (foe?.balloon) balloonStep(dt); else if (foe && G.phase != 'hurt') { const g = clamp(G.gauge, 0, 1), q = 1 - Math.exp(-dt * 4), z = -9 + g * 10.5; foe.g.position.z += (z - foe.g.position.z) * q; foe.g.position.x += (3 - g * .4 - foe.g.position.x) * q; foe.g.scale.setScalar(foe.size * 1.15); }
  } else if (!G) { demoT -= dt; if (demoT < 0) parade(); }
  if (G?.paused) return; clock += dt;
  if (foe?.balloon) wobble(dt); else if (foe) { foe.b.rotation.z = Math.sin(clock * 3) * .06; foe.b.position.y = Math.abs(Math.sin(clock * 3)) * .1; foe.jaw.rotation.x = Math.max(0, Math.sin(clock * 2.2)) * .35; foe.arms.forEach((a, i) => a.rotation.x = Math.sin(clock * 5 + i * 2) * .25); foe.g.rotation.y = -.25; }
  if (hero) { hero.b.rotation.z = Math.sin(clock * 4) * .04; hero.b.position.y = Math.sin(clock * 5) * .04; hero.arms.forEach((a, i) => a.rotation.z = Math.sin(clock * 7 + i * 3) * .25 + (i ? .2 : -.2)); }
  town.rays.rotation.z += dt * (G && G.combo > 3 ? .5 : .06);
  for (const b of bits) { b.t -= dt; b.v.y -= 14 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += dt * 6; if (b.m.position.y < .1) { b.m.position.y = .1; b.v.y *= -.4; } if (b.t < .3) b.m.scale.multiplyScalar(.9); if (b.t < 0) town.s.remove(b.m); } bits = bits.filter(b => b.t > 0);
  shake = Math.max(0, shake - dt * 1.8);
}
function draw() {
  if (!R) return; const s = calm ? 0 : shake * .35, narrow = Math.max(0, 1.25 - cam.aspect); cam.position.set((Math.random() - .5) * s, 3.1 + (Math.random() - .5) * s, 12.2 + narrow * 9); cam.lookAt(0, G ? 2.75 : 2.9 - (cam.aspect < .9 ? 1 : 0), 0);
  const vp = (r, sc, c, bg) => { const y = H - r.top - r.height; R.setViewport(r.left, y, r.width, r.height); R.setScissor(r.left, y, r.width, r.height); R.setClearColor(bg); R.clear(); R.render(sc, c); };
  vp(A, town.s, cam, 0xe23a26); if (B && G) vp(B, pitS, pcam, G.combo > 3 ? 0x8c2456 : 0x0b4f58);
}
let stopLoop = false;
function frame(t) { if (stopLoop) return; slow = slow * .97 + (t - last) * .03; if (slow > 30 && slow < 200 && ratio > 1 && clock > 4) { ratio = 1; slow = 0; layout(); } // weak phones drop to one pixel per point
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; try { step(dt); music(); draw(); } catch (e) { console.error(e); } requestAnimationFrame(frame); }
window.__step = (n, dt = 1 / 30) => { stopLoop = true; for (let i = 0; i < n; i++) step(dt); draw(); }; window.__step1 = dt => { stopLoop = true; step(dt); };
menu(); layout(); requestAnimationFrame(frame);
load(S.lv || 5).then(() => load(5)).then(() => { menu(); parade(); }).catch(() => { $('load').textContent = 'The monsters did not load. Check your connection, then press Fight.'; });
document.fonts?.ready.then(layout);
}
