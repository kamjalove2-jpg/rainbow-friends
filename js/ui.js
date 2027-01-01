// 화면 도우미
import { sfx, speak, who } from './audio.js';
import { store, pet } from './store.js';
import { View } from './view.js';
import { Rig, rot, frame } from './rig.js';
import { PETS } from './pets.js';

export const $ui = document.getElementById('ui'), $over = document.getElementById('over'), $bub = document.getElementById('bubble');
export const view = new View(document.getElementById('stage'));

export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const btn = (cls, label, fn, aria) => h('button', { class: 'b ' + cls, 'aria-label': aria, onclick: (e) => { sfx('tap'); fn(e); } }, label);

// 화면 전환: 이전 화면의 타이머를 모두 정리한다
let cur = null;
export function screen(build) {
  if (cur) { cur.live = false; cur.ts.forEach(clearTimeout); cur.off.forEach((f) => f()); }
  const s = cur = { live: true, ts: [], off: [], later: (f, ms) => { const t = setTimeout(() => s.live && f(), ms); s.ts.push(t); return t; }, wait: (ms) => new Promise((r) => s.later(r, ms)), loop(f) { const g = (n) => { if (s.live) { f(n); requestAnimationFrame(g); } }; requestAnimationFrame(g); } };
  view.onDown = view.onMove = view.onUp = view.onTap = view.onPet = view.onSky = view.onHold = view.onSlide = view.onDizzy = null; view.hid = false; view.study = 0; view.bub = null; view.leg = 0; who.id = null; view.lock = false; view.foam = [];
  $ui.replaceChildren(); hideBubble(); build(s); return s;
}
export const nowScreen = () => cur;

// 말풍선 (캐릭터 머리 위를 따라다님)
let bt = 0;
export function hideBubble() { $bub.hidden = true; clearTimeout(bt); }
export function bubble(text, ms = 2600) { $bub.hidden = true; void $bub.offsetWidth; $bub.textContent = text; $bub.hidden = false; clearTimeout(bt); if (ms) bt = setTimeout(hideBubble, ms); }
(function follow() {
  requestAnimationFrame(follow); if ($bub.hidden) return;
  const b = view.head || view.box, w = $bub.offsetWidth / 2 + 10, y = b.y - (b.r || 60) * 1.12 - 14;
  $bub.classList.toggle('flat', !!view.bub); if (view.bub) { $bub.style.left = view.bub.x + 'px'; $bub.style.top = view.bub.y + 'px'; return; }
  $bub.style.left = Math.max(w, Math.min(innerWidth - w, b.x)) + 'px'; $bub.style.top = Math.max($bub.offsetHeight + ($ui.querySelector('.ask') ? 100 : 90), y) + 'px';
})();
export function say(text, spoken = text, ms) { bubble(text, ms ?? 1600 + text.length * 130); return speak(spoken); }

export function modal(...kids) { const v = h('div', { class: 'veil' }, h('div', { class: 'card' }, ...kids)); $over.append(v); return { el: v, close: () => v.remove() }; }
export function toast(t) { const e = h('div', { class: 'toast', role: 'status' }, t); $over.append(e); setTimeout(() => e.remove(), 2600); }

// 작은 정지 그림
export function thumb(id, g, cls = '') {
  const cv = h('canvas', { width: 240, height: 260, class: cls }), c = cv.getContext('2d'), r = new Rig(c);
  c.translate(120, 246); const k = [0.86, 0.94, 0.9][g] * (id === 'mong' && g === 2 ? 0.86 : 1); c.scale(k, k);
  const p = { B: frame(rot(PETS[id].yaw, -0.07, 0)), t: 1, hy: 0, hp: 0, hr: 0, al: 0, ar: 0, step: 0, sway: 0, ear: 0, flap: 0, power: 0, blink: 0, lx: 0, ly: 0, mouth: 0, eye: 'open' };
  PETS[id].draw(r, p, g); r.flush(); return cv;
}
// 받침에 맞는 조사
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };
export const petName = () => pet()?.name || PETS[store.cur]?.name || '';

// 고르기 문제: 한 번 틀리면 갸우뚱, 두 번 틀리면 정답이 반짝
export function choose(s, items, right, { cls = '', wrong, ok }) {
  let miss = 0, lock = false; const box = h('div', { class: 'pick' });
  items.forEach((it) => {
    const b = h('button', { class: 'b ' + cls, 'aria-label': it.label || String(it.v), style: it.style || '', 'data-v': it.v, onclick: () => {
      if (lock || b.classList.contains('no')) return;
      if (it.v === right) { lock = true; s.later(() => box.remove(), 350); ok(miss, b); return; }
      miss++; b.classList.add('no'); sfx('nope'); view.play('think'); wrong && wrong(it, miss);
      if (miss >= 2 || items.length === 2) [...box.children].find((x) => x.dataset.v === String(right)).classList.add('hint');
    } }, it.html ?? ''); box.append(b);
  });
  $ui.append(box); return box;
}
