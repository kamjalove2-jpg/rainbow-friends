// 소리와 목소리. 학습앱(한글 친구들)의 방식을 그대로 따른다.
import { store } from './store.js';
import { idb, allEntries } from './db.js';
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* 무시 */ }

let ctx = null, master = null;
const VOL = { normal: 1.3, loud: 2.2, max: 3.2 };
function ensure() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 10; comp.ratio.value = 8;
    master = ctx.createGain(); master.connect(comp).connect(ctx.destination); applyVolume();
  } catch { ctx = null; }
  return ctx;
}
export function applyVolume() { if (master) master.gain.value = VOL[store.settings.vol] || VOL.loud; }
export function unlock() { const c = ensure(); try { if (c && c.state !== 'running') c.resume(); } catch { /* 무시 */ } }

function tone(f, t0, dur, type = 'sine', vol = 0.3, to = 0) {
  if (!ctx || !store.settings.sound) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(t0, dur, vol = 0.3, freq = 1800, q = 0.8) {
  if (!ctx || !store.settings.sound) return;
  const n = Math.ceil(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; s.connect(f).connect(g).connect(master); s.start(ctx.currentTime + t0);
}
const SCALE = [523, 587, 659, 698, 784, 880, 988, 1047];
export function sfx(n, i = 0) {
  unlock();
  switch (n) {
    case 'tap': tone(660, 0, 0.1, 'triangle'); break;
    case 'count': tone(SCALE[i % 8], 0, 0.22, 'triangle', 0.3); break;
    case 'stroke': tone(784, 0, 0.12); tone(988, 0.09, 0.16); break;
    case 'win': [523, 659, 784, 1047, 1319].forEach((f, k) => tone(f, k * 0.1, 0.3, 'triangle', 0.3)); break;
    case 'grow': [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, k) => tone(f, k * 0.14, 0.5, 'triangle', 0.3)); break;
    case 'pop': tone(500, 0, 0.12, 'sine', 0.35, 1200); break;
    case 'nope': tone(330, 0, 0.16, 'sine', 0.2, 280); tone(280, 0.14, 0.2, 'sine', 0.2, 240); break;
    case 'jump': tone(300, 0, 0.25, 'sine', 0.3, 800); break;
    case 'giggle': [880, 1046, 932, 1174].forEach((f, k) => tone(f, k * 0.09, 0.1, 'sine', 0.22, f * 1.2)); break;
    case 'yum': tone(240, 0, 0.09, 'square', 0.1); tone(210, 0.14, 0.09, 'square', 0.1); tone(260, 0.28, 0.1, 'square', 0.1); break;
    case 'bub': tone(400 + Math.random() * 500, 0, 0.08, 'sine', 0.14, 1100); break;
    case 'shard': [784, 988, 1175, 1568].forEach((f, k) => tone(f, k * 0.07, 0.3, 'sine', 0.26)); break;
    case 'magic': for (let k = 0; k < 12; k++) tone(400 + k * 130, k * 0.05, 0.3, 'triangle', 0.16); break;
    case 'sleep': [659, 587, 523, 392].forEach((f, k) => tone(f, k * 0.3, 0.6, 'sine', 0.2)); break;
    case 'clap': noise(0, 0.12, 1.1, 1500); noise(0.015, 0.16, 0.7, 2600); tone(1047, 0.05, 0.25, 'triangle', 0.2); break;
    case 'sneeze': tone(420, 0, 0.3, 'sine', 0.16, 760); noise(0.85, 0.28, 0.9, 2400); tone(900, 0.85, 0.2, 'sine', 0.22, 300); break;
    case 'rain': for (let k = 0; k < 12; k++) tone(900 + Math.random() * 900, k * 0.06, 0.07, 'sine', 0.09, 600); break;
    case 'fart': for (let k = 0; k < 7; k++) tone(135 - k * 7 + (k % 2) * 22, 0.55 + k * 0.055, 0.075, 'sawtooth', 0.17, 85); break;
    case 'dizzy': for (let k = 0; k < 6; k++) tone(k % 2 ? 420 : 640, k * 0.22, 0.24, 'sine', 0.17, k % 2 ? 640 : 420); break;
    case 'cold': [1568, 1760, 1976, 1760, 1976].forEach((f, k) => tone(f, k * 0.08, 0.2, 'sine', 0.13)); break;
    case 'scoop': tone(320, 0, 0.12, 'sine', 0.3, 190); noise(0, 0.12, 0.25, 900); break;
    case 'bell': tone(1319, 0, 0.5, 'sine', 0.28); tone(1047, 0.18, 0.7, 'sine', 0.28); break;
    case 'blow': noise(0, 0.5, 0.35, 700, 1.4); break;
    case 'boing': for (let k = 0; k < 4; k++) tone(190, k * 0.9 + 0.12, 0.32, 'sine', 0.32, 760); break;
    case 'roar': tone(170, 0.75, 0.9, 'sawtooth', 0.2, 80); tone(120, 0.75, 1, 'square', 0.1, 60); noise(0.75, 0.9, 0.5, 420); break;
    case 'robot': [880, 440, 660, 1320, 550, 990, 440, 1100, 660, 880].forEach((f, k) => tone(f, k * 0.35, 0.1, 'square', 0.08)); break;
    case 'ink': tone(190, 0.1, 0.8, 'triangle', 0.16, 330); for (let k = 0; k < 9; k++) tone(420 + Math.random() * 500, 0.95 + k * 0.15, 0.13, 'sine', 0.16, 1200); break;
    case 'fire': noise(0.7, 1.7, 0.6, 700, 0.6); tone(220, 0.7, 1.6, 'sine', 0.1, 520); break;
    case 'chirp': for (let k = 0; k < 6; k++) tone(1500 + (k % 3) * 260, k * 0.32, 0.12, 'sine', 0.16, 2300); break;
    case 'stamp': tone(260, 0, 0.09, 'sine', 0.4, 120); tone(1175, 0.06, 0.18, 'triangle', 0.18); break;
    case 'run': for (let k = 0; k < 14; k++) tone(k % 2 ? 230 : 180, k * 0.2, 0.07, 'square', 0.08); break;
    case 'float': [523, 659, 784, 988, 784, 988, 1175].forEach((f, k) => tone(f, k * 0.28, 0.6, 'sine', 0.16)); break;
    case 'hug': [523, 659, 784].forEach((f, k) => tone(f, k * 0.12, 0.7, 'sine', 0.18)); break;
    case 'knock': tone(180, 0, 0.08, 'square', 0.16); tone(120, 0.02, 0.1, 'sine', 0.3); break;
  }
}

// ---- 목소리 ----
const can = 'speechSynthesis' in window;
let voice = null;
const score = (v) => (/premium|프리미엄/i.test(v.name) ? 3 : 0) + (/enhanced|향상|고품질|neural|natural/i.test(v.name) ? 2 : 0) + (v.localService ? 0.5 : 0);
export const koVoices = () => (can ? speechSynthesis.getVoices().filter((v) => /^ko/i.test(v.lang)).sort((a, b) => score(b) - score(a)) : []);
export function pickVoice() { const vs = koVoices(); voice = vs.find((v) => v.voiceURI === store.settings.voice) || vs[0] || null; }
if (can) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }

// 아이패드는 손가락으로 누른 순간에 한 번 말해 두어야 이후 목소리가 나온다
export function prime() { unlock(); try { if (can) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch { /* 무시 */ } }

let seq = 0, src = null, cancelAt = 0;
const busy = () => { try { return speechSynthesis.speaking || speechSynthesis.pending; } catch { return false; } };
export function hush() {
  seq++;
  try { if (can && busy()) { speechSynthesis.cancel(); cancelAt = performance.now(); } } catch { /* 무시 */ }
  try { if (src) src.stop(); } catch { /* 무시 */ } src = null;
}
export function speak(text, rate = 0.9) {
  hush(); const my = seq;
  if (!store.settings.sound || !text) return Promise.resolve();
  if (store.settings.clips) { const parts = split(text); if (parts) return playAll(parts.map((k) => async () => clips[k]), my); }
  if (store.settings.pack) { const parts = packParts(text); if (parts) return playAll(parts, my, 0.05); }
  if (!can) return Promise.resolve();
  return new Promise((res) => {
    let done = false, poll = 0, to = 0;
    const fin = () => { if (!done) { done = true; clearInterval(poll); clearTimeout(to); res(); } };
    const go = () => {
      if (my !== seq) return fin();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; if (voice) u.voice = voice; u.rate = rate; u.pitch = 1.25; u.onend = fin; u.onerror = fin;
      speechSynthesis.speak(u); const t0 = performance.now();
      poll = setInterval(() => { if (my !== seq || (performance.now() - t0 > 700 && !busy())) fin(); }, 200);
      to = setTimeout(fin, 2500 + (text.length * 450) / rate);
    };
    const gap = 150 - (performance.now() - cancelAt); if (gap > 0) setTimeout(go, gap); else go();
  });
}

// ---- 학습앱에서 가져온 녹음·음성 파일 ----
const clips = {};
export const norm = (s) => (s || '').normalize('NFC').replace(/[^가-힣ㄱ-ㅣa-z0-9]/gi, '');
export const clipCount = () => Object.keys(clips).length;
async function prep(key, blob) {
  const c = ensure(); if (!c) return;
  try {
    const ab = await blob.arrayBuffer(), buf = await new Promise((a, b) => { const p = c.decodeAudioData(ab, a, b); if (p && p.then) p.then(a, b); });
    const d = buf.getChannelData(0); let pk = 0; for (let i = 0; i < d.length; i += 4) pk = Math.max(pk, Math.abs(d[i]));
    clips[key] = { buf, gain: pk > 0.01 ? Math.min(6, 0.5 / pk) : 1 };
  } catch { /* 재생할 수 없는 파일은 건너뜀 */ }
}
export async function loadClips() { try { for (const [k, b] of await allEntries('rec')) await prep(k, b); } catch { /* 저장소 사용 불가 */ } }
export async function addClip(text, blob) { const k = norm(text); if (!k) return; await idb('rec', 'readwrite', (s) => s.put(blob, k)); await prep(k, blob); }
const split = (text) => (clipCount() ? cut(norm(text), (k) => clips[k]) : null);
// 가장 적은 조각으로 문장을 이어 붙인다. 하나라도 없으면 null
function cut(t, has) {
  const n = t.length; if (!n) return null;
  const best = new Array(n + 1).fill(null); best[0] = [];
  for (let i = 1; i <= n; i++) for (let j = Math.max(0, i - 40); j < i; j++) { const k = t.slice(j, i); if (best[j] && has(k) && (!best[i] || best[j].length + 1 < best[i].length)) best[i] = [...best[j], k]; }
  return best[n];
}

// ---- 캐릭터 목소리: voice/<캐릭터>.bin 하나에 모든 대사가 이어져 있고 index.json에 위치가 있다 ----
export const who = { id: null }; // 다른 캐릭터가 말할 때(가게 손님) 잠깐 바꾼다
let index = null; const packs = {}, loads = {};
const loadIndex = () => (index ||= fetch('voice/index.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
// 나중에 더한 대사는 '<캐릭터>+1' 파일에 따로 둔다. 그래야 이미 받은 큰 파일을 다시 받지 않는다
export const loadPack = (id) => (id && packs[id]?.bin && packs[id].more ? Promise.resolve() : (loads[id] ||= load(id).finally(() => { delete loads[id]; })));
async function load(id) {
  if (!id) return; if (!packs[id]) await loadMain(id); const P = packs[id], I = await loadIndex(), x = I[id + '+1']; if (!P?.bin) return; if (!x) { P.more = 1; return; }
  try { const r = await fetch(`voice/${I.files[id + '+1']}`); if (!r.ok) throw 0; P.bin2 = await r.arrayBuffer(); P.ix = { ...P.ix }; for (const k in x) P.ix[k] = [...x[k], 1]; P.more = 1; } catch { /* 다음에 다시 */ }
}
async function loadMain(id) {
  const ix = (await loadIndex())[id]; if (!ix || packs[id]) return; packs[id] = { ix, bin: null, buf: {} };
  try { const r = await fetch(`voice/${(await loadIndex()).files?.[id] || id + '.bin'}`); if (!r.ok) throw 0; packs[id].bin = await r.arrayBuffer(); } catch { delete packs[id]; }
}
// 목소리 파일은 커서 놀이를 막지 않게 뒤에서 하나씩 받아 둔다. 다 받으면 인터넷 없이도 모든 친구가 말한다
export async function keepVoices() {
  try {
    const f = Object.values((await loadIndex()).files || {}), c = await caches.open('rainbow-voice'); for (const q of await c.keys()) if (!f.includes(q.url.split('/').pop())) await c.delete(q);
    for (const n of f) if (!(await c.match(`voice/${n}`))) { const r = await fetch(`voice/${n}`); if (r.ok && !(await c.match(`voice/${n}`))) await c.put(`voice/${n}`, r); }
  } catch { /* 인터넷이 없으면 다음에 켤 때 이어서 받는다 */ }
}
export const packReady = (id) => !!packs[id]?.bin;
export const inPack = (id, text) => !!(packReady(id) && cut(norm(text), (k) => packs[id].ix[k]));
function packParts(text) {
  const id = who.id || store.cur || 'mong', P = packs[id]; if (!P) { loadPack(id); return null; } if (!P.bin) return null;
  const keys = cut(norm(text), (k) => P.ix[k]); return keys && keys.map((k) => async () => {
    if (!P.buf[k]) { const [o, n, q] = P.ix[k], ab = (q ? P.bin2 : P.bin).slice(o, o + n), c = ensure(); if (!c) return null; const buf = await new Promise((a, b) => { const p = c.decodeAudioData(ab, a, b); if (p && p.then) p.then(a, b); }).catch(() => null); if (!buf) return null; P.buf[k] = { buf, gain: 1 }; const old = Object.keys(P.buf); if (old.length > 70) delete P.buf[old[0]]; }
    return P.buf[k];
  });
}
async function playAll(list, my, gap = 0) {
  for (const get of list) {
    const q = await get(); if (my !== seq) return; if (!q) continue; unlock();
    await new Promise((res) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = q.buf; g.gain.value = q.gain; s.connect(g).connect(master); s.onended = () => (gap ? setTimeout(res, gap * 1000) : res()); src = s; s.start(); });
  }
}
