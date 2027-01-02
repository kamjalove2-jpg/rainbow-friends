// 저장: 이 기기의 브라우저 안에만 남는다.
import { ORDER } from './data.js';
const KEY = 'rainbow_v1';
export const COST = { fast: 2, normal: 3, slow: 5 }; // 무지개 조각 하나에 필요한 놀이 점수
export const newPet = () => ({ stage: 0, name: '', food: 70, fun: 70, clean: 90, energy: 90, shards: 0, pts: 0, last: Date.now(), asleep: false });
const def = () => ({
  child: '', cur: '', pets: {}, stats: {}, play: {}, mix: {}, bonus: {}, taught: 0, daily: null, stars: [],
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
// d = 마지막으로 만난 날, w = 틀린 날(다른 날 다시 맞히면 지운다)
export function mark(id, ok) { const s = store.stats[id] || (store.stats[id] = { ok: 0, ng: 0 }), t = today(); s[ok ? 'ok' : 'ng']++; s.d = t; if (!ok) s.w = t; else if (s.w && s.w !== t) delete s.w; save(); }
const ago = (d) => Math.round((new Date(today()) - new Date(d)) / 864e5), okAll = (x) => (store.stats[x]?.ok || 0) + (store.stats['w' + x]?.ok || 0);

// 오늘의 글자: 하루에 하나씩 쉬운 순서로 주인공이 되고, 어제의 주인공은 오늘 복습한다. 24개가 다 지나가면 처음부터 다시
export function daily() {
  const t = today(), old = store.daily; if (old?.date === t) return old;
  let left = ORDER.filter((x) => !store.stars.includes(x)); if (!left.length) { store.stars = []; left = ORDER.filter((x) => x !== old?.main); }
  const main = left.find((x) => okAll(x) < 2) || left[0]; store.stars.push(main);
  store.daily = { date: t, main, review: old?.main || null, said: 0 }; save(); return store.daily;
}
// 요일마다 권하는 놀이(일~토). 넷째 칸은 부모 모드에서 꺼 두면 그림 그리기로 바꾸는 설정
const PLAN = [['draw', '친구 색칠', '그림 그리기 할래?'], ['draw', '글자 그림', '그림 그리기 할래?'], ['food', '숫자 세며 밥 주기', '숫자를 세면서 밥 먹을까?', 'num'], ['magic', '마법 글자 쓰기', '글자를 써 볼까?', 'write'], ['quiz', '글자 찾기', '글자 찾기 할래?', 'listen'], ['clean', '색깔 목욕', '색깔 거품으로 목욕할까?', 'color'], ['ice', '아이스크림 가게', '아이스크림 가게 열까?']];
export const todayPlay = () => { const p = PLAN[new Date().getDay()]; return p[3] && !store.settings[p[3]] ? PLAN[1] : p; };
// 오늘의 글자가 가장 자주, 덜 익혔거나 틀렸던 것이 그다음으로 자주 나온다. 잘하는 것은 2~4일에 한 번만 나온다
export function weigh(ids) {
  const D = daily(), at = (x) => (x ? ids.findIndex((i) => i === x || i === 'w' + x) : -1), a = at(D.main), b = at(D.review);
  const w = ids.map((id) => {
    const s = store.stats[id] || { ok: 0, ng: 0 }, v = 1 + 2 / (1 + s.ok) + Math.min(3, (s.ng * 2) / (1 + s.ok));
    if (s.w && s.w !== today()) return v * 2.5;
    return s.ok >= 4 && s.ok > s.ng * 2 && s.d && ago(s.d) < (s.ok >= 8 ? 4 : 2) ? v * 0.12 : v;
  }), rest = w.reduce((m, v, i) => m + (i === a || i === b ? 0 : v), 0);
  if (a >= 0) w[a] = Math.max(w[a], rest * 0.75); if (b >= 0) w[b] = Math.max(w[b], rest * 0.3);
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
  return ids[ids.length - 1];
}
