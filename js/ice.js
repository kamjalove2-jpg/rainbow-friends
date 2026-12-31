// 아이스크림 가게: 재미가 먼저, 색깔과 개수는 주문 속에 살짝. 주문과 달라도 손님은 맛있게 먹는다
import { store, change, save } from './store.js';
import { sfx, hush, speak, who, loadPack } from './audio.js';
import { h, btn, screen, $ui, view, say, bubble, shuffle, hideBubble } from './ui.js';
import { IDS } from './pets.js';
import { RAINBOW } from './rig.js';
import { UNIT } from './nums.js';
import { goHome } from './home.js';

const FLAVOR = [['berry', '딸기맛', '#ff8fb8'], ['banana', '바나나맛', '#ffe066'], ['choco', '초코맛', '#8d5a3b'], ['mint', '민트맛', '#7fe0bd'], ['blue', '블루베리맛', '#8c9bff']];
const TOP = [['cherry', '🍒', '체리'], ['cookie', '🍪', '쿠키'], ['star', '⭐', '별사탕'], ['rain', '🌈', '무지개 가루']];
const F = Object.fromEntries(FLAVOR.map((f) => [f[0], f])), T = Object.fromEntries(TOP.map((t) => [t[0], t]));
const pick = (a) => a[(Math.random() * a.length) | 0], MAX = 8;
const back = (pts) => { const b = btn('sq', '🏠', () => { hush(); goHome(pts()); }, '집으로'); b.style.position = 'absolute'; return b; };

// 아이스크림 그림 (주문표와 손에 든 것 모두 같은 그림)
function draw(box, it, small) {
  box.replaceChildren(h('div', { class: 'cone' }), ...it.scoops.map((f, i) => h('div', { class: 'scoop' + (small || i < it.scoops.length - 1 ? '' : ' new'), style: `--c:${F[f][2]};bottom:calc(var(--z)*${0.98 + i * 0.6})` })),
    ...it.tops.map((t, i) => {
      const b = 0.98 + Math.max(0, it.scoops.length - 1) * 0.6;
      if (t === 'rain') return h('div', { class: 'sprinkle', style: `bottom:calc(var(--z)*${b + 0.3})` }, Array.from({ length: 12 }, (_, k) => h('i', { style: `background:${RAINBOW[k % 7]};left:${8 + ((k * 37) % 84)}%;top:${(k * 53) % 90}%;rotate:${k * 47}deg` })));
      return h('div', { class: 'top1', style: `bottom:calc(var(--z)*${b + (i % 3 === 0 ? 0.72 : 0.5)});left:${[50, 24, 76][i % 3]}%` }, T[t][1]);
    }));
}

export function iceShop() {
  screen(() => {
    view.nightTo = 0; view.mood = 'spark'; view.place(0.5, 0.62, view.land ? 0.44 : 0.34); view.play('happy'); say('아이스크림 가게에 온 걸 환영해!');
    const tile = (e, t, f) => { const b = btn('mode', [h('span', {}, e), t], f); return b; };
    $ui.append(back(() => 0), h('div', { class: 'ask b' }, '🍦 아이스크림 가게'), h('div', { class: 'dock' }, tile('🧑‍🍳', '손님 받기', () => shop(false)), tile('🎨', '마음대로 만들기', () => shop(true))));
  });
}

function shop(free) {
  screen((s) => {
    view.study = !free && store.settings.num ? 0.25 : 0; const mine = Math.max(0, (store.pets[store.cur]?.stage || 1) - 1), GUESTS = 3; let n = 0, made = 0, guest = store.cur, want = null, it = { scoops: [], tops: [] }, busy = true;
    const cup = h('div', { class: 'ice' }), order = h('div', { class: 'ice mini' }), ask = h('div', { class: 'ask b order', onclick: () => tell() }), pr = h('div', { class: 'prog' }, Array.from({ length: GUESTS }, () => h('i')));
    const give = btn('big give', '🍦 자, 여기!', () => serve()), undo = btn('sq', '↩️', () => { if (busy) return; if (it.tops.length) it.tops.pop(); else it.scoops.pop(); sfx('pop'); paint(); }, '하나 빼기');
    const tubs = FLAVOR.map(([id, name, c]) => { const b = btn('tub', h('span', {}), () => scoop(id, b), name); b.style.setProperty('--c', c); return b; });
    const tops = TOP.map(([id, e, name]) => btn('sq', e, () => top(id), name));
    const desk = h('div', { class: 'desk' }, h('div', { class: 'tubs' }, tubs), h('div', { class: 'tubs' }, tops, undo, give));
    $ui.append(back(() => (free && made ? 1 : 0)), desk, cup); if (!free) $ui.append(ask, pr);
    // 높이 쌓을수록 화면에 맞게 작아진다
    const paint = () => { draw(cup, it); const r = desk.getBoundingClientRect(), need = 1.1 + Math.max(1, it.scoops.length) * 0.6 + 0.7, room = r.top - Math.max(96, innerHeight * 0.13); cup.style.bottom = innerHeight - r.top - 6 + 'px'; cup.style.setProperty('--z', Math.min(104, innerWidth * 0.21, room / need) + 'px'); cup.classList.toggle('wob', it.scoops.length > 3); give.classList.toggle('off', !it.scoops.length); };
    const spot = () => { const H = innerHeight, y = (desk.getBoundingClientRect().top + 26) / H; return [view.land ? 0.64 : 0.7, y, Math.min(0.46, y - 0.2)]; };
    addEventListener('resize', fit); s.off.push(() => removeEventListener('resize', fit)); function fit() { paint(); view.place(...spot()); }
    const scoop = (id, b) => {
      if (busy) return; if (it.scoops.length >= MAX) { sfx('nope'); view.play('laugh'); return say('우와, 더는 못 쌓아!'); }
      it.scoops.push(id); sfx('scoop'); s.later(() => sfx('count', it.scoops.length - 1), 90); paint(); const r = b.getBoundingClientRect(); view.spark('dot', r.left + r.width / 2, r.top, 6, { col: F[id][2], v: 110 });
      if (it.scoops.length === 5) { view.play('jump'); say('우와, 산처럼 높다!'); } else speak(F[id][1]);
    };
    const top = (id) => { if (busy) return; if (!it.scoops.length) { view.play('think'); return say('아이스크림부터 올려 줘!'); } if (it.tops.length >= 6) it.tops.shift(); it.tops.push(id); sfx('shard'); paint(); speak(T[id][2]); };

    // 주문: 첫 손님은 한 가지 맛, 마지막 손님은 두 가지 맛과 토핑
    const make = () => {
      const num = store.settings.num ? (store.settings.level === 'easy' ? 3 : 4) : 2, fs = shuffle(FLAVOR.slice(0, store.settings.level === 'easy' ? 4 : 5)).map((f) => f[0]);
      if (n < 2) { const c = n === 0 ? 1 + ((Math.random() * 2) | 0) : 2 + ((Math.random() * (num - 1)) | 0); return { scoops: Array(c).fill(fs[0]), tops: n ? [pick(TOP)[0]] : [], text: `${F[fs[0]][1]} ${UNIT[c]} 개 주세요!` }; }
      return { scoops: [fs[0], fs[1]], tops: [pick(TOP)[0]], text: `${F[fs[0]][1]} 하나, ${F[fs[1]][1]} 하나 주세요!` };
    };
    const tell = () => { if (want && !busy) say(want.text + (want.tops.length ? ` ${T[want.tops[0]][2]}도 올려 줘!` : ''), undefined, 5200); };
    const come = () => {
      busy = true; it = { scoops: [], tops: [] }; paint();
      if (free) { busy = false; view.set(store.cur, mine); view.place(...spot()); view.mood = 'spark'; return say(made ? '또 만들어 줘!' : '마음대로 만들어 봐!'); }
      if (n >= GUESTS) { who.id = null; view.set(store.cur, mine); view.place(...spot(), true); $ui.replaceChildren(); view.place(0.5, 0.76, 0.44); sfx('win'); view.confetti(); view.play('dance'); say('오늘 장사 끝! 다 맛있게 먹었어!'); change('fun', 25); change('food', 10); save(); return s.later(() => goHome(2), 4200); }
      const old = guest; guest = n === 0 ? store.cur : pick(IDS.filter((i) => i !== old)); who.id = guest; loadPack(guest);
      const [x, y, z] = spot(); view.set(guest, guest === store.cur ? mine : Math.max(0, (store.pets[guest]?.stage || 1) - 1)); view.place(1.3, y, z, true); view.place(x, y, z); view.mood = 'spark'; view.play('jump'); sfx('bell');
      want = make(); draw(order, want, true); order.style.height = `calc(var(--z)*${1.35 + want.scoops.length * 0.6 + (want.tops.length ? 0.35 : 0)})`; ask.replaceChildren(order, h('span', {}, '🔊')); s.later(() => { busy = false; view.play('wave'); tell(); }, 1300);
    };
    const same = () => [...it.scoops].sort().join() === [...want.scoops].sort().join() && want.tops.every((t) => it.tops.includes(t));
    const serve = () => {
      if (busy) return; if (!it.scoops.length) { view.play('think'); return say('아직 비어 있어!'); }
      busy = true; hideBubble(); const r = cup.getBoundingClientRect(), got = it, m = view.mouth || view.box; cup.classList.remove('wob'); view.play('open'); sfx('jump');
      const dx = m.x - (r.left + r.width / 2), dy = m.y - (r.top + r.height * 0.3); cup.style.transition = 'transform .55s'; cup.style.transform = `translate(calc(-50% + ${dx}px),${dy}px) scale(.55)`;
      s.later(() => { cup.style.transition = ''; cup.style.transform = ''; it = { scoops: [], tops: [] }; paint(); eat(got); }, 620);
    };
    const eat = (got) => {
      const bites = Math.min(3, got.scoops.length); for (let i = 0; i < bites; i++) s.later(() => { view.play('eat'); sfx('yum'); view.spark('dot', view.mouth.x, view.mouth.y, 9, { v: 130, s: 7, col: F[got.scoops[i]][2] }); }, i * 480);
      const ok = free || (() => { it = got; const v = same(); it = { scoops: [], tops: [] }; return v; })(), cold = got.scoops.length > 4 || Math.random() < 0.25;
      s.later(() => {
        made++; if (!free) { n++; [...pr.children].forEach((c, i) => c.classList.toggle('on', i < n)); }
        const next = (ms) => s.later(come, ms), love = () => { view.spark('heart', view.box.x, view.box.y - 30, 12, { v: 170, up: 120, g: -20, s: 18, col: '#ff6b9d' }); };
        if (cold) { view.play('freeze'); sfx('cold'); say('앗, 차가워! 머리가 띵해!'); s.later(() => { view.play('happy'); love(); say(ok ? '그래도 최고로 맛있어!' : '다른 맛도 맛있네!'); }, 2600); return next(5000); }
        if (ok) { view.play(pick(['happy', 'love', 'spin'])); love(); sfx('win'); say(pick(['와, 정말 맛있다!', '내가 먹고 싶던 거야!', '냠냠, 최고야!'])); return next(3000); }
        // 주문과 달라도 재밌는 반응으로 넘어간다
        const more = got.scoops.length > want.scoops.length, less = got.scoops.length < want.scoops.length;
        view.play(more ? 'laugh' : 'ears'); sfx('giggle'); love(); say(more ? '하하, 더 많이 줬네! 신난다!' : less ? '한입에 쏙! 또 먹고 싶다!' : '어, 깜짝 맛이네! 맛있다!'); next(3400);
      }, bites * 480 + 300);
    };
    view.onTap = (z, x, y) => { if (busy) return; view.play('tickle'); sfx('giggle'); view.spark('star', x, y, 5); if (free) say('하하, 간지러워!'); else tell(); };
    view.place(...spot(), true); come();
  });
}
