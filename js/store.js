// 저장: 이 기기의 브라우저 안에만 남는다.
const KEY = 'rainbow_v1';
export const COST = { fast: 2, normal: 3, slow: 5 }; // 무지개 조각 하나에 필요한 놀이 점수
export const newPet = () => ({ stage: 0, name: '', food: 70, fun: 70, clean: 90, energy: 90, shards: 0, pts: 0, last: Date.now(), asleep: false });
const def = () => ({
  child: '', cur: '', pets: {}, stats: {}, play: {}, mix: {}, bonus: {}, taught: 0,
  settings: { limit: 20, level: 'easy', grow: 'normal', sound: true, vol: 'loud', voice: '', clips: true, pack: true, mix: 30, numMax: 5, num: true, color: true, write: true, listen: true, digits: true },
});
let S;
export let saveOk = true;
try { S = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { S = {}; }
const d0 = def();
export const store = { ...d0, ...S, settings: { ...d0.settings, ...(S.settings || {}) } };
export function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); saveOk = true; } catch { saveOk = false; } }
export function replaceAll(j) {
  const d = def();
  for (const k of Object.keys(d)) store[k] = k === 'settings' ? { ...d.settings, ...(j.settings || {}) } : (j[k] ?? d[k]);
  save();
}
export function reset() { replaceAll({ settings: store.settings, child: store.child }); }

export const pet = () => store.pets[store.cur];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const DOWN = { food: 12, fun: 10, clean: 7, energy: 6 }; // 한 시간에 줄어드는 양

// 시간이 흐른 만큼 상태를 줄인다. 아무리 오래 비워도 30 아래로는 내려가지 않는다.
export function passTime(p = pet(), now = Date.now()) {
  if (!p || p.stage === 0) return;
  const h = Math.max(0, Math.min(72, (now - p.last) / 3.6e6)); p.last = now;
  for (const k of Object.keys(DOWN)) {
    if (p.asleep && k === 'energy') { p.energy = clamp(p.energy + h * 60); continue; }
    const rate = DOWN[k] * (p.asleep ? 0.4 : 1);
    if (p[k] > 30) p[k] = Math.max(30, p[k] - h * rate);
  }
}
export function change(k, v) { const p = pet(); if (p) p[k] = clamp(p[k] + v, k === 'energy' ? 10 : 0); }
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// w = 지금 화면에서 공부가 차지하는 몫(0~1). 오늘의 공부 시간도 함께 센다
export function tick(sec, w = 0) { const t = today(); store.play = { [t]: (store.play[t] || 0) + sec }; store.mix = { [t]: (store.mix?.[t] || 0) + sec * w }; }
export const studyShare = () => { const all = store.play[today()] || 0; return all < 1 ? 0 : (store.mix?.[today()] || 0) / all; };
// 목표까지 모자란 공부 시간(초)
export const studyGap = () => ((store.play[today()] || 0) * store.settings.mix) / 100 - (store.mix?.[today()] || 0);
export const needStudy = () => (store.play[today()] || 0) > 60 && studyShare() * 100 < store.settings.mix;
export const leftSec = () => { const l = store.settings.limit; return l ? (l + (store.bonus[today()] || 0)) * 60 - (store.play[today()] || 0) : Infinity; };

// 학습 기록: 맞힌 수, 틀린 수
export function mark(id, ok) { const s = store.stats[id] || (store.stats[id] = { ok: 0, ng: 0 }); s[ok ? 'ok' : 'ng']++; save(); }
// 자주 틀리거나 아직 덜 익힌 것이 조금 더 자주 나온다
export function weigh(ids) {
  const w = ids.map((id) => { const s = store.stats[id] || { ok: 0, ng: 0 }; return 1 + 2 / (1 + s.ok) + Math.min(3, (s.ng * 2) / (1 + s.ok)); });
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
  return ids[ids.length - 1];
}
