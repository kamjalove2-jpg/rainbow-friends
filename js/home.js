// 집: 알 고르기, 부화, 돌보기, 성장, 친구 도감
import { store, pet, newPet, passTime, change, save, COST, leftSec, today } from './store.js';
import { sfx, hush, speak, unlock } from './audio.js';
import { h, btn, screen, $ui, $over, view, say, bubble, modal, thumb, petName, hideBubble, toast, josa } from './ui.js';
import { PETS, IDS, SOON } from './pets.js';
import { RAINBOW } from './rig.js';
import { feed, wash, magic, balls } from './games.js';
import { parentGate } from './parent.js';

const STAGE = ['알', '아기', '어린이', '완전체'];
const COLNAME = ['빨강', '주황', '노랑', '초록', '파랑', '남색', '보라'];
export const canHatch = () => IDS.filter((i) => !store.pets[i]).length > 0 && IDS.every((i) => !store.pets[i] || store.pets[i].stage === 3);

// ---------- 알 고르기 ----------
export function eggs() {
  const list = IDS.filter((i) => !store.pets[i]); let i = 0;
  screen((s) => {
    view.nightTo = 0; view.place(0.5, 0.74, 0.46);
    const show = () => { view.egg = { id: list[i], wob: 1, crack: 0 }; view.id = null; sfx('jump'); ttl.textContent = `어떤 알이 좋아?`; };
    const ttl = h('div', { class: 'ask b' });
    const arrow = (d, t) => { const b = btn('sq', t, () => { i = (i + d + list.length) % list.length; show(); }, d < 0 ? '이전 알' : '다음 알'); b.style.cssText = `position:absolute;top:50%;${d < 0 ? 'left' : 'right'}:max(16px,8vw);width:76px;height:76px`; return b; };
    const go = btn('big', '이 알로 할래!', () => hatch(list[i])); const dock = h('div', { class: 'dock' }, go);
    $ui.append(ttl, dock); if (list.length > 1) $ui.append(arrow(-1, '◀'), arrow(1, '▶'));
    if (Object.keys(store.pets).length) { const b = btn('sq', '🏠', () => goHome(), '집으로'); b.style.position = 'absolute'; $ui.append(b); }
    view.onTap = () => { view.egg.wob = 1; sfx('knock'); };
    show(); s.later(() => speak('어떤 알이 좋아?'), 300);
  });
}

export function hatch(id) {
  if (!store.pets[id]) store.pets[id] = newPet(); store.cur = id; save();
  screen((s) => {
    view.egg = { id, wob: 1, crack: 0 }; view.id = null; view.place(0.5, 0.74, 0.5); $ui.append(h('div', { class: 'ask b' }, '👆 톡톡 두드려 봐!')); speak('톡톡 두드려 봐!'); let n = 0;
    view.onTap = (z, x, y) => {
      if (n >= 6) return; n++; view.egg.crack = n; view.egg.wob = 1 + n * 0.25; sfx('knock'); view.spark('star', x, y, 5 + n);
      if (n === 6) s.later(() => {
        const p = store.pets[id]; Object.assign(p, { stage: 1, last: Date.now() }); save();
        view.white = 1.4; view.set(id, 0); view.mood = 'spark'; sfx('grow'); view.confetti(); view.play('happy'); $ui.replaceChildren();
        s.later(() => say(PETS[id].hi), 900); s.later(() => naming(id, () => goHome()), 4200);
      }, 700);
    };
  });
}
export function naming(id, then) {
  const p = store.pets[id], inp = h('input', { type: 'text', maxlength: 8, value: p.name || PETS[id].name, 'aria-label': '이름' });
  const m = modal(h('h2', {}, '이름을 지어 줘!'), inp, btn('big', '좋아!', () => { p.name = inp.value.trim() || PETS[id].name; save(); m.close(); view.play('love'); say(`내 이름은 ${p.name}!`); then && setTimeout(then, 1500); }));
  speak('이름을 지어 줘!');
}

// ---------- 집 ----------
const GAUGE = [['food', '🍎', '#ff6b6b', '배부름'], ['fun', '💗', '#ff8fc4', '기분'], ['clean', '🫧', '#3fb6ff', '깨끗함'], ['energy', '⚡', '#ffc52e', '기운']];
let petN = 0, first = true;
export function goHome(pts = 0) {
  const p = pet(); if (!p) return eggs(); if (p.stage === 0) return hatch(store.cur);
  passTime(p); if (p.stage < 3) p.pts += pts; save(); if (leftSec() <= 0) return rest();
  if (p.asleep) return sleep();
  screen((s) => {
    view.set(store.cur, p.stage - 1); view.nightTo = 0; view.place(0.5, view.land ? 0.8 : 0.76, view.land ? 0.55 : 0.44);
    const gs = GAUGE.map(([k, e, c, n]) => h('div', { class: 'g', style: `--c:${c}`, role: 'img', 'aria-label': n }, h('i', {}, e)));
    const sh = RAINBOW.map((c) => h('b', { style: `--c:${c};--f:0` })), name = h('div', { class: 'name' }, petName());
    const mid = h('div', { class: 'mid' }, name, p.stage < 3 ? h('div', { class: 'sh', role: 'img', 'aria-label': '무지개 조각' }, sh) : h('div', { class: 'sh' }, '👑 완전체'));
    const care = [['food', '🍎', '밥', feed], ['clean', '🫧', '목욕', wash], ['magic', '✨', '마법', magic], ['fun', '🎈', '놀기', balls], ['energy', '🌙', '잠', sleep]]
      .filter(([k]) => k !== 'magic' || store.settings.write).map(([k, e, n, f]) => { const b = btn('care', [h('span', {}, e), n], () => { hush(); f(); }); b.dataset.k = k; return b; });
    const act = (e, n, a) => btn('sq', e, () => { if (view.act && view.act.n === 'special') return; view.play(a); sfx(a === 'jump' ? 'jump' : a === 'spin' ? 'magic' : 'stroke'); change('fun', 1); if (a === 'wave') say(store.child ? `${callName(store.child)}, 안녕!` : '안녕!'); if (a === 'dance') tune(s); }, n);
    const sp = btn('sq sp' + (p.stage < 3 ? ' off' : ''), p.stage < 3 ? '🔒' : '🌈', () => { if (p.stage < 3) { view.play('think'); return say('다 크면 필살기를 보여줄게!'); } if (view.act?.n === 'special') return; view.play('special'); sfx('magic'); say(SPECIAL[store.cur]); s.later(() => sfx('grow'), 1100); }, '필살기');
    const gear = btn('sq', '⚙️', parentGate, '부모 모드'), bk = btn('sq', '📖', book, '친구 도감');
    $ui.append(h('div', { class: 'top' }, h('div', { class: 'gs' }, gs), h('div', { class: 'gs', style: 'flex-direction:column;width:auto' }, gear, bk)), mid, h('div', { class: 'acts' }, act('👋', '인사', 'wave'), act('🦘', '점프', 'jump'), act('🎵', '춤', 'dance'), act('🌀', '한 바퀴', 'spin'), sp), h('div', { class: 'dock' }, care));
    const paint = () => {
      GAUGE.forEach(([k], i) => { gs[i].style.setProperty('--v', p[k]); gs[i].classList.toggle('low', p[k] < 40); });
      const need = COST[store.settings.grow] || 3; sh.forEach((b, i) => { b.style.setProperty('--f', i < p.shards ? 1 : i === p.shards ? p.pts / need : 0); b.classList.toggle('on', i < p.shards); });
      view.dirty = p.clean < 45; const low = GAUGE.map(([k]) => k).filter((k) => p[k] < 40).sort((a, b) => p[a] - p[b])[0];
      view.mood = p.energy < 30 ? 'sleepy' : low && p[low] < 34 ? 'sad' : 'open'; care.forEach((b) => b.classList.toggle('want', b.dataset.k === low)); return low;
    };
    const WANT = { food: '배고파, 꼬르륵', fun: '심심해, 놀아줘!', clean: '몸이 간질간질, 씻고 싶어', energy: '하암, 졸려' }, CHAT = ['오늘은 뭐 하고 놀까?', '너랑 놀아서 좋아!', '나를 빙글 돌려 봐!', '마법 보고 싶어?', '머리 쓰다듬어 줘!'];
    const idle = () => { s.later(() => { passTime(p); save(); const low = paint(); if (leftSec() <= 0) return rest(); if (!view.act && !$over.children.length) { if (low) { if (low === 'energy') view.play('yawn'); say(WANT[low]); } else if (Math.random() < 0.6) say(CHAT[(Math.random() * CHAT.length) | 0]); else view.play(['wave', 'happy', 'love', 'jump'][(Math.random() * 4) | 0]); } idle(); }, 14000); };
    view.onTap = (z, x, y) => {
      if (view.act?.n === 'special') return; if (z === 'head') { view.play('love'); sfx('stroke'); view.spark('heart', x, y, 6, { v: 80, up: 110, g: -30, s: 16, col: '#ff6b9d' }); if (Math.random() < 0.4) say('헤헤, 좋아!'); } else if (z === 'cheek') { view.play('cheek'); sfx('pop'); view.spark('heart', x, y, 3, { v: 60, up: 90, g: -20, s: 13, col: '#ff9cc6' }); if (Math.random() < 0.4) say('볼이 말랑말랑!'); } else { view.play('tickle'); sfx('giggle'); view.spark('star', x, y, 5); if (Math.random() < 0.4) say('하하, 간지러워!'); } loved();
    };
    view.onPet = (x, y) => { view.spark('heart', x, y - 20, 4, { v: 70, up: 120, g: -30, s: 18, col: '#ff6b9d' }); sfx('stroke'); loved(); };
    view.onSky = (x, y) => { view.spark('star', x, y, 6); sfx('bub'); };
    const loved = () => { change('fun', 3); if (++petN % 8 === 0) give(1); paint(); save(); };
    // 놀이 점수 → 무지개 조각
    const give = (n) => {
      if (p.stage >= 3) return; const need = COST[store.settings.grow] || 3; p.pts += n; let got = -1;
      while (p.pts >= need && p.shards < 7) { p.pts -= need; got = p.shards++; } if (p.shards >= 7) p.pts = 0; save(); paint();
      if (got >= 0) { sfx('shard'); const r = sh[got].getBoundingClientRect(); view.spark('star', r.left + 10, r.top + 12, 14, { col: RAINBOW[got], v: 160 }); if (p.shards < 7) say(`${COLNAME[got]} 조각을 찾았다!`); }
      if (p.shards >= 7) s.later(grow, 1300);
    };
    const grow = () => {
      if (p.stage >= 3 || p.shards < 7) return; $ui.replaceChildren(); view.onTap = view.onPet = null; hideBubble(); view.mood = 'open'; sfx('grow'); speak('우와, 몸이 반짝반짝해!'); view.play('grow');
      s.later(() => { p.stage++; p.shards = 0; p.pts = 0; save(); view.white = 1.5; view.g = p.stage - 1; view.confetti(); sfx('win'); }, 2100);
      s.later(() => { const e = h('div', { class: 'ask b' }, p.stage === 3 ? '👑 완전체가 됐어!' : `✨ ${STAGE[p.stage]}가 됐어!`); $ui.append(e); speak(p.stage === 3 ? '완전체가 됐어! 이제 필살기를 쓸 수 있어!' : '어린이가 됐어!'); }, 2600); s.later(() => goHome(), 7000);
    };
    paint(); idle();
    if (pts && p.stage < 3) s.later(() => give(0), 500); else if (p.shards >= 7) s.later(grow, 800); else if (first) { first = false; s.later(() => { view.play('wave'); say(store.child ? `${callName(store.child)}, 보고 싶었어!` : '보고 싶었어!'); }, 600); }
    s.paint = paint;
  });
}
const SPECIAL = { mong: '무지개 사탕비!', bolt: '무지개 번개!', star: '별빛 회오리!' };
const callName = (n) => josa(n, '아', '야');
function tune(s) { [0, 4, 2, 4, 7, 4, 2, 0, 0, 4, 2, 4, 7, 7].forEach((n, i) => s.later(() => sfx('count', n), i * 290)); }

// ---------- 잠 ----------
function sleep() {
  const p = pet(), was = p.energy, already = p.asleep; p.asleep = true; p.last = Date.now(); save();
  screen((s) => {
    view.set(store.cur, p.stage - 1); view.place(0.5, 0.76, 0.42); view.nightTo = 1; view.mood = 'sleep'; view.act = null;
    const fill = h('i'), bar = h('div', { class: 'bar', style: '--c:#ffc52e;bottom:auto;top:max(20px,env(safe-area-inset-top))' }, fill);
    const wake = (full) => { p.asleep = false; save(); view.nightTo = 0; view.mood = 'spark'; sfx('win'); view.play('happy'); say(full ? '아, 잘 잤다!' : '벌써 아침이야?'); s.later(() => goHome(was < 80 && p.energy > was + 15 ? 1 : 0), 1600); $ui.replaceChildren(); };
    $ui.append(bar, h('div', { class: 'dock' }, btn('big', '☀️ 깨우기', () => wake(false)))); view.onTap = () => sfx('sleep'); view.uy = 0;
    if (!already) { sfx('sleep'); bubble('잘 자...', 2500); speak('잘 자', 0.7); }
    const t = () => s.later(() => { if (!p.asleep) return; if (leftSec() <= 0) return rest(); p.energy = Math.min(100, p.energy + 3); p.last = Date.now(); fill.style.width = p.energy + '%'; save(); if (p.energy >= 100) wake(true); else t(); }, 700); fill.style.width = p.energy + '%'; t();
  });
}

// ---------- 오늘 놀이 끝 ----------
export function rest() {
  const p = pet(); screen(() => {
    if (p) { p.asleep = true; p.last = Date.now(); save(); view.set(store.cur, Math.max(0, p.stage - 1)); } view.nightTo = 1; view.mood = 'sleep'; view.place(0.5, 0.76, 0.42); hush();
    $ui.append(h('div', { class: 'ask b' }, '🌙 오늘은 많이 놀았어. 내일 또 만나!'), h('div', { class: 'dock' }, btn('sq', '⚙️', parentGate, '부모 모드'))); $ui.querySelector('.ask').style.cssText = 'white-space:normal;width:min(92vw,620px);max-width:none;justify-content:center;text-align:center'; speak('오늘은 많이 놀았어. 내일 또 만나!');
  });
}

// ---------- 친구 도감 ----------
export function book() {
  const cards = IDS.map((id) => { const q = store.pets[id];
    if (q && q.stage) return btn('', [thumb(id, q.stage - 1), q.name || PETS[id].name, h('small', {}, STAGE[q.stage])], () => { m.close(); store.cur = id; save(); goHome(); });
    return btn('', [thumb(id, 0, 'dim'), '?', h('small', {}, canHatch() ? '알을 깨워 줘!' : '아직 알이야')], () => { if (canHatch()) { m.close(); eggs(); } else { sfx('nope'); toast('지금 친구를 완전체로 키우면 만날 수 있어!'); speak('지금 친구를 다 키우면 만날 수 있어!'); } }); });
  const m = modal(h('h2', {}, '무지개 친구들'), h('div', { class: 'gal' }, cards), h('div', { class: 'gal', style: 'grid-template-columns:repeat(auto-fit,minmax(88px,1fr))' }, SOON.map((n) => h('div', { class: 'b soon' }, n, h('small', {}, '곧 만나!')))), btn('big', '닫기', () => m.close()));
  m.el.firstChild.classList.add('book'); m.el.style.touchAction = 'pan-y'; m.el.querySelectorAll('*').forEach((e) => { e.style.touchAction = 'pan-y'; });
}
