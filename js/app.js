import { store, pet, passTime, save, tick, leftSec } from './store.js';
import { unlock, prime, loadClips, loadPack, keepVoices, hush } from './audio.js';
import { h, view, $ui, btn, screen } from './ui.js';
import { goHome, eggs } from './home.js';
import { inParent } from './parent.js';
import { persist } from './db.js';

for (const e of ['pointerdown', 'pointerup', 'touchend']) addEventListener(e, unlock, { capture: true });
for (const e of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(e, (x) => x.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); save(); } else if (pet()) { passTime(); save(); } });
let tk = 0; setInterval(() => { if (!document.hidden && !inParent && started) { tick(1, view.study || 0); if (++tk % 5 === 0) save(); } }, 1000);
// 화면을 돌리면 집 화면은 새로 배치
let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (started && $ui.querySelector('.acts')) goHome(); }, 350); });

let started = false;
screen(() => {
  // 첫 화면: 한 번 눌러야 아이패드에서 소리가 난다
  const p = pet(); if (p && p.stage) view.set(store.cur, p.stage - 1); else view.egg = { id: 'mong', wob: 1, crack: 0 };
  view.place(0.5, 0.76, 0.42, true);
  $ui.append(h('div', { class: 'mid', style: 'top:9vh;width:100%' }, h('div', { class: 'name', style: 'font-size:min(13vw,84px)' }, '무지개 친구들')),
    h('div', { class: 'dock' }, btn('big', '▶ 놀자!', () => { started = true; prime(); persist(); view.egg = null; goHome(); })));
});
loadClips(); loadPack(store.cur || 'mong'); setTimeout(keepVoices, 6000);
if ('serviceWorker' in navigator && self === top && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__app = { store, view };
