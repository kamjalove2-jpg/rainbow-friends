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
  if (store.settings.clips) { const parts = split(text); if (parts) return playAll(parts, my); }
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
function split(text) {
  const t = norm(text), n = t.length; if (!n || !clipCount()) return null;
  const best = new Array(n + 1).fill(null); best[0] = [];
  for (let i = 1; i <= n; i++) for (let j = Math.max(0, i - 20); j < i; j++) { const k = t.slice(j, i); if (best[j] && clips[k] && (!best[i] || best[j].length + 1 < best[i].length)) best[i] = [...best[j], k]; }
  return best[n];
}
async function playAll(keys, my) {
  for (const k of keys) {
    if (my !== seq) return; unlock();
    await new Promise((res) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = clips[k].buf; g.gain.value = clips[k].gain; s.connect(g).connect(master); s.onended = res; src = s; s.start(); });
  }
}
