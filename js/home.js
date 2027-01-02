// 집: 알 고르기, 부화, 돌보기, 성장, 친구 도감
import { store, needStudy, studyGap, daily, todayPlay, mark, weigh, pet, newPet, passTime, change, save, COST, leftSec, today } from './store.js';
import { sfx, hush, speak, unlock, loadPack } from './audio.js';
import { h, btn, screen, $ui, $over, view, say, bubble, modal, thumb, petName, hideBubble, toast, josa, choose, shuffle } from './ui.js';
import { PETS, IDS } from './pets.js';
import { RAINBOW } from './rig.js';
import { feed, wash, magic, balls, pool } from './games.js';
import { drawMenu } from './draw.js';
import { BY } from './data.js';
import { iceShop } from './ice.js';
import { COUNT } from './nums.js';
import { parentGate } from './parent.js';

const STAGE = ['알', '아기', '어린이', '완전체'];
const COLNAME = ['빨강', '주황', '노랑', '초록', '파랑', '남색', '보라'];
const HALF = 4; // 무지개 조각 7칸 가운데 이만큼 채우면 다른 친구로 바꿀 수 있다
const half = (p) => p.stage > 1 || p.shards >= HALF;
export const canHatch = () => IDS.some((i) => !store.pets[i]) && IDS.every((i) => !store.pets[i] || half(store.pets[i]));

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
        s.later(() => say(PETS[id].hi), 900); s.later(() => { view.play('wave'); say(`내 이름은 ${PETS[id].name}!`); }, 4000); s.later(() => naming(id, () => goHome()), 6600);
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
    const HOME = () => [0.5, view.land ? 0.8 : 0.76, view.land ? 0.55 : 0.44];
    loadPack(store.cur); view.set(store.cur, p.stage - 1); view.nightTo = 0; view.place(...HOME());
    const gs = GAUGE.map(([k, e, c, n]) => h('div', { class: 'g', style: `--c:${c}`, role: 'img', 'aria-label': n }, h('i', {}, e)));
    const sh = RAINBOW.map((c) => h('b', { style: `--c:${c};--f:0` })), name = h('div', { class: 'name' }, petName());
    const mid = h('div', { class: 'mid' }, name, p.stage < 3 ? h('div', { class: 'sh', role: 'img', 'aria-label': '무지개 조각' }, sh) : h('div', { class: 'sh' }, '👑 완전체'));
    const swap = btn('swap', '🔄 친구 바꾸기', () => { hush(); stop(); book(); }); const D = daily(), TP = todayPlay(), LT = BY[D.main], teach = store.settings.listen || store.settings.write; mid.append(h('div', { class: 'mrow' }, teach && btn('swap', `⭐ ${D.main}`, () => intro(), `오늘의 글자 ${LT.say}`), swap));
    const care = [['food', '🍎', '밥', feed], ['clean', '🫧', '목욕', wash], ['magic', '✨', '마법', magic], ['fun', '🎈', '놀기', balls], ['energy', '🌙', '잠', sleep]]
      .filter(([k]) => k !== 'magic' || store.settings.write).map(([k, e, n, f]) => { const b = btn('care', [h('span', {}, e), n], () => { hush(); f(); }); b.dataset.k = k; return b; });
    const act = (e, n, a) => btn('sq', e, () => { if (view.act && view.act.n === 'special') return; stop(); view.play(a); sfx(a === 'jump' ? 'jump' : a === 'spin' ? 'magic' : 'stroke'); change('fun', 1); if (a === 'wave') say(store.child ? `${callName(store.child)}, 안녕!` : '안녕!'); if (a === 'dance') tune(s); }, n);
    const sp = btn('sq sp' + (p.stage < 3 ? ' off' : ''), p.stage < 3 ? '🔒' : '🌈', () => { if (p.stage < 3) { view.play('think'); return say('다 크면 필살기를 보여줄게!'); } if (view.act?.n === 'special') return; stop(); view.play('special'); sfx('magic'); say(SPECIAL[store.cur] || PETS[store.cur].special); s.later(() => sfx('grow'), 1100); }, '필살기');
    const gear = btn('sq', '⚙️', parentGate, '부모 모드'), bk = btn('sq', '📖', book, '친구 도감');
    let toy = null; const stop = () => { if (!toy) return; const t = toy; toy = null; t.live = false; t.end(); view.hid = false; const d = $ui.querySelector('.dock'); if (d) d.hidden = false; if (['hide', 'hold', 'fiveL', 'fiveR'].includes(view.act?.n)) view.act = null; };
    const TA = TALENT[store.cur] || PETS[store.cur].talent, MENU = [['draw', '🎨', '그림 그리기'], ['ice', '🍦', '아이스크림 가게'], ['ball', '⚽', '공놀이'], ['five', '✋', '하이파이브'], ['seek', '🌳', '숨바꼭질'], ['mimic', '🕺', '따라 춤추기'], ['tickle', '🪶', '간지럼 참기'], ['bubble', '🧼', '비눗방울'], ['peek', '🙈', '까꿍'], ['talent', TA.icon, TA.name], ['quiz', '🔎', '글자 찾기']];
    const go = (k) => { if (view.act?.n === 'special') return; hush(); PLAY[k](); };
    const menu = () => { stop(); hush(); hideBubble(); const m = modal(h('h2', {}, '뭐 하고 놀까?'), h('div', { class: 'plays' }, MENU.map(([k, e, n]) => btn(k === TP[0] ? 'today' : '', [h('span', {}, e), n], () => { m.close(); go(k); }))), btn('sq', '✕', () => m.close(), '닫기')); m.el.firstChild.classList.add('book'); speak('뭐 하고 놀까?'); };
    const toys = ['draw', 'ice', 'ball', 'talent'].map((k) => { const [, e, n] = MENU.find((q) => q[0] === k), b = btn('sq', e, () => go(k), n); b.dataset.k = k; return b; }); { const b = btn('sq more', '🎪', menu, '놀이 더 보기'); b.dataset.k = 'more'; toys.push(b); }
    $ui.append(h('div', { class: 'top' }, h('div', { class: 'gs' }, gs), h('div', { class: 'gs', style: 'flex-direction:column;width:auto' }, gear, bk)), mid, h('div', { class: 'acts' }, act('👋', '인사', 'wave'), act('🦘', '점프', 'jump'), act('🎵', '춤', 'dance'), act('🌀', '한 바퀴', 'spin'), sp), h('div', { class: 'acts left' }, toys), h('div', { class: 'dock' }, care));
    ([...toys, ...care].find((b) => b.dataset.k === TP[0]) || toys.at(-1)).classList.add('today'); // 오늘의 놀이에 별을 단다
    const paint = () => {
      swap.hidden = !half(p);
      GAUGE.forEach(([k], i) => { gs[i].style.setProperty('--v', p[k]); gs[i].classList.toggle('low', p[k] < 40); });
      const need = COST[store.settings.grow] || 3; sh.forEach((b, i) => { b.style.setProperty('--f', i < p.shards ? 1 : i === p.shards ? p.pts / need : 0); b.classList.toggle('on', i < p.shards); });
      view.dirty = p.clean < 45; const low = GAUGE.map(([k]) => k).filter((k) => p[k] < 40).sort((a, b) => p[a] - p[b])[0];
      view.mood = p.energy < 30 ? 'sleepy' : low && p[low] < 34 ? 'sad' : 'open'; care.forEach((b) => b.classList.toggle('want', b.dataset.k === low)); return low;
    };
    const WANT = { food: '배고파, 꼬르륵', fun: '심심해, 놀아줘!', clean: '몸이 간질간질, 씻고 싶어', energy: '하암, 졸려' }, CHAT = ['오늘은 뭐 하고 놀까?', '너랑 놀아서 좋아!', '나를 빙글 돌려 봐!', '마법 보고 싶어?', '머리 쓰다듬어 줘!', '꾹 눌러서 안아 줘!', '구름을 톡 눌러 봐!', '무지개를 문질러 봐!', '꽃을 톡 눌러 봐!', '나를 빙빙 돌려 봐!'];
    const idle = () => { s.later(() => { passTime(p); save(); const low = paint(); if (leftSec() <= 0) return rest(); if (toy) { if (++toy.age > 2) stop(); } else if (!view.act && !$over.children.length) { if (low) { if (low === 'energy') view.play('yawn'); say(WANT[low]); } else if (Math.random() < 0.3) invite(); else if (Math.random() < 0.6) say(Math.random() < 0.2 ? hello() : pick(CHAT)); else view.play(['wave', 'happy', 'love', 'jump'][(Math.random() * 4) | 0]); } idle(); }, 14000); };
    view.onTap = (z, x, y) => {
      if (view.act?.n === 'special') return; if (toy?.tap) return toy.tap(z);
      const now = performance.now(); taps = now - lastTap < 900 ? taps + 1 : 1; lastTap = now;
      if (taps >= 5) { taps = 0; view.play('laugh'); sfx('giggle'); s.later(() => sfx('giggle'), 700); view.spark('star', x, y, 12); say('깔깔깔, 그만 간지럽혀!'); return loved(); }
      if (z === 'belly' && Math.random() < 0.3) { view.play('fart'); sfx('fart'); s.later(() => view.spark('text', view.box.x - view.box.r * 0.5, view.box.y + view.box.r * 0.5, 4, { text: '💨', v: 120, a: 2.8, up: 10, g: -10, s: 34 }), 620); say('뿡! 헤헤, 방귀 나왔다!'); return loved(); }
      const T = TOUCH[z]; if (T) { view.play(T.act); sfx(T.sfx); view.spark(T.fx, x, y, 6, { v: 90, up: 90, s: 13 }); say(T[store.cur] || PETS[store.cur].say?.[z] || T.say); return loved(); }
      if (z === 'head') { view.play('love'); sfx('stroke'); view.spark('heart', x, y, 6, { v: 80, up: 110, g: -30, s: 16, col: '#ff6b9d' }); if (Math.random() < 0.4) say('헤헤, 좋아!'); } else if (z === 'cheek') { view.play('cheek'); sfx('pop'); view.spark('heart', x, y, 3, { v: 60, up: 90, g: -20, s: 13, col: '#ff9cc6' }); if (Math.random() < 0.4) say('볼이 말랑말랑!'); } else { view.play('tickle'); sfx('giggle'); view.spark('star', x, y, 5); if (Math.random() < 0.4) say('하하, 간지러워!'); } loved();
    };
    view.onPet = (x, y) => { view.spark('heart', x, y - 20, 4, { v: 70, up: 120, g: -30, s: 18, col: '#ff6b9d' }); sfx('stroke'); loved(); };
    view.onDizzy = () => { if (view.act?.n === 'special' || toy) return; view.play('dizzy', () => { if (s.live) say('또 돌려 줘!'); }); sfx('dizzy'); say('어지러워~ 빙글빙글 돈다!'); loved(2); };
    view.onHold = (x, y) => { if (view.act?.n === 'special' || toy) return; view.play('hug'); sfx('hug'); say('꼬옥! 포근해!'); for (let i = 0; i < 4; i++) s.later(() => view.spark('heart', view.box.x, view.box.y - view.box.r * 0.5, 4, { v: 90, up: 110, g: -30, s: 18, col: '#ff6b9d', spread: 90 }), i * 350); loved(2); };
    // 배경: 구름은 비, 꽃은 나비, 무지개는 문지르면 피아노처럼 소리가 난다
    let note = -1;
    view.onSlide = (x, y) => { const q = view.scenery(x, y); if (q?.n !== 'rainbow') return false; if (q.i !== note) { note = q.i; sfx('count', q.i); view.spark('star', x, y, 5, { col: RAINBOW[q.i % 7], v: 110 }); clearTimeout(noteT); noteT = s.later(() => { note = -1; }, 350); } return true; };
    let noteT = 0;
    view.onSky = (x, y) => {
      const q = view.scenery(x, y);
      if (q?.n === 'cloud') { sfx('rain'); for (let i = 0; i < 8; i++) s.later(() => view.spark('drop', q.x + q.z, q.y + q.z, 4, { v: 20, up: -120, g: 520, col: '#5cbcff', s: 9, life: 1.3, spread: q.z * 3.4 }), i * 90); if (!toy && !view.act) { view.play('ears'); say('비가 온다, 주룩주룩!'); } } else if (q?.n === 'flower') { sfx('shard'); for (let i = 0; i < 3; i++) view.spark('text', q.x, q.y - 10, 1, { text: '🦋', v: 70, a: -0.6 - i * 0.9, up: 70, g: -12, life: 3, s: 34 }); if (!toy && !view.act) { view.play('happy'); say('우와, 나비다!'); } } else { view.spark('star', x, y, 6); sfx('bub'); }
    };
    const loved = (n = 1) => { change('fun', 3 * n); const a = (petN / 8) | 0; petN += n; if (((petN / 8) | 0) > a) give(1); paint(); save(); };
    // 같이 놀기: 한 번에 하나만. toy.tap이 있으면 캐릭터를 누를 때 그쪽이 먼저 반응한다
    const start = (o) => { stop(); toy = { age: 0, live: true, end() {}, ...o }; if (o.wide) $ui.querySelector('.dock').hidden = true; return toy; };
    const done = (line, n = 3) => { stop(); view.play('happy'); sfx('win'); view.spark('star', view.box.x, view.box.y, 18, { v: 240 }); say(line); loved(n); study(3200); };
    // 오늘 공부가 정한 비중보다 적으면 놀이 뒤에 글자 문제를 하나 낸다
    const study = (ms) => { if (store.settings.listen && needStudy() && performance.now() - quizAt > 15000) s.later(() => { if (!toy && !$over.children.length && needStudy() && view.act?.n !== 'special' && $ui.querySelector('.acts')) PLAY.quiz(Math.max(1, Math.min(3, Math.round(studyGap() / 7)))); }, ms); };
    const el = (cls, t, aria, fn) => { const b = h('button', { class: cls, 'aria-label': aria, onpointerdown: (e) => { e.preventDefault(); fn(); }, onkeydown: (e) => { if (e.key === 'Enter') fn(); } }, t); $ui.append(b); return b; };
    const PLAY = {
      ball() {
        let n = 0, x = 0, y = 0, on = false; const me = start({ end: () => b.remove() }), ok = () => s.live && me.live;
        const b = el('toy', '⚽', '공 던지기', () => { if (!on) return; on = false; me.age = 0; b.hidden = true; sfx('jump'); view.fly('⚽', x, y, view.box.x, view.box.y, 0.55, 70, () => { if (!ok()) return; n++; view.play('catch'); sfx('pop'); view.spark('star', view.box.x, view.box.y, 9); say(n % 2 ? '받았다!' : '나이스!'); s.later(() => { if (ok()) n >= 4 ? done('공놀이 재밌다!', 4) : send(); }, 1300); }); }); b.hidden = true;
        const send = () => { view.play('throw'); s.later(() => { if (!ok()) return; const q = view.spot('handR'); x = innerWidth * (n % 2 ? 0.3 : 0.7); y = innerHeight * 0.64; sfx('jump'); view.fly('⚽', q.x, q.y, x, y, 0.65, 70, () => { if (!ok()) return; b.style.left = x + 'px'; b.style.top = y + 'px'; b.hidden = false; on = true; sfx('knock'); }); }, 380); };
        say('공 간다, 받아 봐!'); send();
      },
      peek() {
        const show = () => { if (!s.live || !me.live) return; stop(); view.play('peek'); sfx('giggle'); view.spark('star', view.box.x, view.box.y, 16, { v: 220 }); say('까꿍!'); loved(2); };
        const me = start({ tap: show }); say('나 어디 있게?'); view.play('hide', show);
      },
      five() {
        let k = 0; const me = start({ end: () => b.remove(), tap: (z) => { if (z === 'handL' || z === 'handR') hit(); } }), side = () => (k % 2 ? 'handL' : 'handR');
        const hit = () => { if (!me.live || !ready) return; ready = false; b.hidden = true; me.age = 0; const q = view.spot(side()); sfx('clap'); view.white = 0.25; view.spark('star', q.x, q.y, 20, { v: 280 }); say('짝!'); k++; view.play('happy'); s.later(() => { if (me.live) k >= 3 ? done('우린 최고의 친구야!') : up(); }, 1100); };
        let ready = false; const b = el('five', '', '하이파이브', hit); b.hidden = true;
        const up = () => { view.play(k % 2 ? 'fiveL' : 'fiveR', () => { if (me.live && ready) stop(); }); s.later(() => { if (!me.live) return; ready = true; b.hidden = false; }, 480); };
        s.loop(() => { if (!me.live || b.hidden) return; const q = view.spot(side()); b.style.left = q.x + 'px'; b.style.top = q.y + 'px'; });
        say('하이파이브!'); up();
      },
      bubble() {
        let list = [], left = 12, last = 0; const me = start({ end: () => list.forEach((q) => q.b.remove()) });
        const blow = () => { if (!s.live || !me.live || !left) return; left--; const m = view.mouth || view.box, z = 58 + Math.random() * 46, q = { x: m.x, y: m.y, z, vx: (Math.random() - 0.5) * innerWidth * 0.42, vy: -26 - Math.random() * 34, ph: Math.random() * 6, a: 0 }; q.b = el('bub', '', '비눗방울', () => { if (!list.includes(q)) return; me.age = 0; list = list.filter((o) => o !== q); q.b.remove(); sfx('pop'); view.spark('dot', q.px, q.py, 12, { v: 190, s: 6 }); if (Math.random() < 0.35) view.play('jump'); if (!list.length && !left) done('방울방울, 예쁘다!'); }); q.b.style.width = q.b.style.height = z + 'px'; list.push(q); view.play('open'); if (left % 3 === 0) sfx('blow'); s.later(blow, 260); };
        s.loop((t) => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; if (!me.live) return; list = list.filter((q) => { q.a += dt; q.x += q.vx * dt; q.vx *= Math.exp(-dt * 0.9); q.y += q.vy * dt; q.px = Math.max(q.z / 2, Math.min(innerWidth - q.z / 2, q.x + Math.sin(q.a * 1.6 + q.ph) * 14)); q.py = q.y; q.b.style.transform = `translate(${q.px - q.z / 2}px,${q.py - q.z / 2}px) scale(${Math.min(1, q.a * 3)})`; if (q.y < -q.z) { q.b.remove(); return false; } return true; }); if (!list.length && !left) done('방울방울, 예쁘다!'); });
        say('후, 후! 비눗방울이야!'); s.later(blow, 700);
      },
      ice() { stop(); iceShop(); },
      // 숨바꼭질: 흔들리는 나무 뒤에 숨어 있다. 다른 나무에서는 동물 친구가 나온다
      seek() {
        let n = 0, at = 0, lock = true; const trees = [0, 1, 2].map((i) => el('tree', '🌳', '나무', () => look(i))), me = start({ wide: true, end: () => { trees.forEach((t) => t.remove()); view.place(...HOME()); } });
        const px = (i) => (view.land ? [0.25, 0.5, 0.75] : [0.27, 0.5, 0.73])[i]; trees.forEach((t, i) => { t.style.left = px(i) * 100 + '%'; });
        const hint = () => s.later(() => { if (!me.live) return; if (!lock) { trees[at].classList.remove('shake'); void trees[at].offsetWidth; trees[at].classList.add('shake'); sfx('bub'); } hint(); }, 2400);
        const hide = () => { lock = true; view.place(...HOME()); at = (Math.random() * 3) | 0; say('꼭꼭 숨어라!'); view.play('spin'); s.later(() => { if (!me.live) return; view.spark('star', view.box.x, view.box.y, 24, { v: 260 }); sfx('magic'); view.hid = true; view.act = null; hideBubble(); lock = false; speak('나 어디 있게?'); }, 1500); };
        const look = (i) => { if (lock || !me.live) return; me.age = 0; const r = trees[i].getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.3; if (i !== at) { sfx('pop'); view.spark('text', x, y, 1, { text: pick(['🐿️', '🐰', '🦋', '🐸', '🐥']), v: 20, up: 260, g: 420, life: 1.5, s: 60 }); speak(pick(['여기 없지롱!', '다른 데 있지!'])); trees[i].classList.remove('shake'); void trees[i].offsetWidth; trees[i].classList.add('shake'); return; }
          lock = true; n++; view.pos.x = px(i); view.to.x = px(i); view.hid = false; view.play('peek'); sfx('win'); view.confetti(); say('찾았다! 여기 있었지!'); s.later(() => { if (me.live) n >= 3 ? done('숨바꼭질 또 하자!', 4) : hide(); }, 2300); };
        hide(); hint();
      },
      // 따라 춤추기: 내가 하는 동작과 같은 그림 누르기. 다른 것을 누르면 그 동작을 해 버린다
      mimic() {
        const M = [['wave', '👋', '인사'], ['jump', '🦘', '점프'], ['spin', '🌀', '빙글빙글']]; let n = 0, want = 0, lock = true;
        const box = h('div', { class: 'pick' }, M.map(([a, e, t], i) => btn('', e, () => tap(i), t))), me = start({ wide: true, end: () => box.remove() }); $ui.append(box);
        const show = () => { lock = true; want = (want + 1 + ((Math.random() * 2) | 0)) % 3; view.play(M[want][0]); sfx(want === 1 ? 'jump' : 'stroke'); s.later(() => { lock = false; }, 500); };
        const tap = (i) => { if (lock || !me.live) return; me.age = 0; lock = true; view.play(M[i][0]); sfx(i === 1 ? 'jump' : 'count', n); if (i === want) { n++; say(pick(['똑같다!', '잘한다!', '신난다!'])); view.spark('star', view.box.x, view.box.y, 14, { v: 230 }); s.later(() => { if (!me.live) return; if (n < 4) return show(); view.play('dance'); tune(s); say('우리 같이 춤추자!'); s.later(() => { if (me.live) done('춤 최고!', 4); }, 4300); }, 1900); } else { say(`하하, 그건 ${M[i][2]}!`); s.later(() => { if (me.live) show(); }, 2000); } };
        say('나를 따라 해 봐!'); s.later(() => { if (me.live) show(); }, 1500);
      },
      // 간지럼 참기: 톡톡 간질이면 참다가 빵 터진다
      tickle() {
        let n = 0; const fill = h('i'), bar = h('div', { class: 'bar', style: '--c:#ff8fc4' }, fill), me = start({ wide: true, end: () => bar.remove(), tap: () => { n++; me.age = 0; sfx('bub'); view.spark('text', view.box.x, view.box.y, 1, { text: '🪶', v: 90, up: 60, s: 34, spread: 90 }); fill.style.width = (n / 14) * 100 + '%'; if (n === 5) say('으으, 참을 거야!'); if (n === 10) say('푸흡, 못 참겠어!'); if (n >= 14) { stop(); view.play('laugh'); sfx('giggle'); s.later(() => sfx('giggle'), 700); view.confetti(); say('푸하하하! 내가 졌다!'); loved(4); } } });
        $ui.append(bar); view.play('hold'); say('간지럼 참기! 나를 간질여 봐!');
      },
      talent() {
        stop(); view.play(TA.act); sfx(TA.sfx); say(TA.say); loved(); if (!TA.count || !store.settings.num) return;
        // 문어 다리 세기: 톡 누르면 하나씩 들고, 가만히 있으면 혼자 천천히 센다
        let n = 0, ready = false, wait = 0; const num = h('span', { class: 'n' }, '0'), ask = h('div', { class: 'ask b' }, '🐙', num), bar = $ui.querySelector('.mid'), me = start({ wide: true, end: () => { ask.remove(); bar.hidden = false; view.leg = 0; view.study = 0; }, tap: () => next() });
        const next = () => { if (!me.live || !ready || n >= TA.count) return; ready = false; clearTimeout(wait); n++; me.age = 0; view.leg = n; num.textContent = n; sfx('count', n - 1); view.spark('star', view.box.x, view.box.y - view.box.r, 8); say(`${n}!`, `${COUNT[n]}!`); s.later(() => { if (!me.live) return; if (n >= TA.count) return s.later(() => { if (me.live) { mark('n' + n, true); done('다리가 여덟 개!'); } }, 700); ready = true; wait = s.later(next, 1900); }, 700); };
        s.later(() => { if (!me.live) return; bar.hidden = true; if (!view.land) ask.style.top = '112px'; $ui.append(ask); view.study = 0.8; say('내 다리를 같이 세어 보자!'); s.later(() => { ready = true; wait = s.later(next, 1500); }, 1900); }, 3100);
      },
      draw() { stop(); drawMenu(); },
      // 글자 찾기: 듣고 고르기. 많이 맞힌 자음은 낱말의 첫소리를 묻는다
      quiz(left = 1) {
        const all = pool().filter((x) => BY[x]), id = weigh(all), L = BY[id], n = store.settings.level === 'easy' ? 3 : 4, first = L.kind === 'c' && (store.stats[id]?.ok || 0) >= 2, bar = $ui.querySelector('.mid');
        const wrongs = shuffle(all.filter((x) => x !== id && (!first || BY[x].kind === 'c'))).slice(0, n - 1), tell = () => speak(first ? `${L.word}, 무슨 글자로 시작할까?` : `${L.say}, 어디 있을까?`), ask = h('div', { class: 'ask b', onclick: tell }, first ? [L.emoji, L.word] : '한 글자만 찾아 줘!', '🔊');
        const me = start({ wide: true, end: () => { box.remove(); ask.remove(); bar.hidden = false; view.study = 0; } }); bar.hidden = true; view.study = 1; view.play('think'); quizAt = performance.now();
        const box = choose(s, shuffle([id, ...wrongs]).map((v) => ({ v, html: v, label: BY[v].say })), id, { wrong: (it) => { me.age = 0; speak(`이건 ${BY[it.v].say}. ${L.say}, 찾아보자`); }, ok: (miss) => { mark(id, !miss); sfx('win'); view.play('happy'); view.confetti(); say(`${id}! ${L.word}!`, `${L.say}! ${L.word}!`); s.later(() => { if (!me.live) return; stop(); loved(2); if (left > 1) PLAY.quiz(left - 1); }, 2200); } });
        if (!view.land) ask.style.top = '112px'; $ui.append(ask); if (first) tell(); else { speak('한 글자만 찾아 줘!'); s.later(() => { if (me.live) tell(); }, 1700); }
      },
    };
    const invite = (now) => { const [k, t] = now || (Math.random() < 0.5 && !(needStudy() && TP[0] === 'ice')) ? [TP[0], TP[2]] : pick(needStudy() ? [['draw', '그림 그리기 할래?'], ...(store.settings.write ? [['magic', '글자를 써 볼까?']] : [])] : [['draw', '그림 그리기 할래?'], ['ice', '아이스크림 가게 열까?'], ['ball', '공놀이 할래?'], ['five', '하이파이브 할래?'], ['more', '숨바꼭질 할래?'], ['more', '나랑 춤출래?']]), b = [...toys, ...care].find((q) => q.dataset.k === k) || toys.at(-1); say(t); view.play('wave'); b.classList.add('want'); s.later(() => b.classList.remove('want'), 7000); };
    // 오늘의 글자 소개: 하루에 한 번, 그리고 ⭐을 누를 때
    const intro = async () => {
      if (view.act?.n === 'special') return; await Promise.race([loadPack(store.cur), s.wait(2500)]); if (!s.live || $over.children.length) return;
      const ask = h('div', { class: 'ask b', onclick: () => speak(`${LT.say}! ${LT.word}!`) }, '⭐', h('span', { class: 'n' }, D.main), LT.emoji), me = start({ end: () => { ask.remove(); mid.hidden = false; view.study = 0; } });
      mid.hidden = true; $ui.append(ask); view.study = 1; view.play('wave'); sfx('win'); view.spark('star', innerWidth / 2, 90, 22, { v: 260 }); say(`오늘의 글자는 ${D.main}! 같이 놀자!`, `오늘의 글자는 ${LT.say}! 같이 놀자!`);
      s.later(() => { if (!me.live) return; D.said = 1; save(); view.play('happy'); say(`${D.main}! ${LT.word}!`, `${LT.say}! ${LT.word}!`); }, 4200); s.later(() => { if (!me.live) return; stop(); invite(true); }, 7400);
    };
    // 놀이 점수 → 무지개 조각
    const give = (n) => {
      if (p.stage >= 3) return; const need = COST[store.settings.grow] || 3; p.pts += n; let got = -1;
      while (p.pts >= need && p.shards < 7) { p.pts -= need; got = p.shards++; } if (p.shards >= 7) p.pts = 0; save(); paint();
      if (got >= 0) { sfx('shard'); const r = sh[got].getBoundingClientRect(); view.spark('star', r.left + 10, r.top + 12, 14, { col: RAINBOW[got], v: 160 }); if (p.shards < 7) say(p.stage === 1 && p.shards === HALF ? '반이나 모았다! 이제 다른 친구도 만날 수 있어!' : `${COLNAME[got]} 조각을 찾았다!`); }
      if (p.shards >= 7) s.later(grow, 1300);
    };
    const grow = () => {
      if (p.stage >= 3 || p.shards < 7) return; stop(); $ui.replaceChildren(); view.onTap = view.onPet = view.onHold = view.onSlide = view.onSky = view.onDizzy = null; hideBubble(); view.mood = 'open'; sfx('grow'); speak('우와, 몸이 반짝반짝해!'); view.play('grow');
      s.later(() => { p.stage++; p.shards = 0; p.pts = 0; save(); view.white = 1.5; view.g = p.stage - 1; view.confetti(); sfx('win'); }, 2100);
      s.later(() => { const e = h('div', { class: 'ask b' }, p.stage === 3 ? '👑 완전체가 됐어!' : `✨ ${STAGE[p.stage]}가 됐어!`); $ui.append(e); speak(p.stage === 3 ? '완전체가 됐어! 이제 필살기를 쓸 수 있어!' : '어린이가 됐어!'); }, 2600); s.later(() => goHome(), 7000);
    };
    paint(); idle();
    if (pts && p.stage < 3) s.later(() => give(0), 500); else if (p.shards >= 7) s.later(grow, 800); else if (teach && !D.said) { first = false; s.later(intro, 600); } else if (first) { first = false; s.later(() => { view.play('wave'); say(store.child ? `${callName(store.child)}, 보고 싶었어!` : hello()); }, 600); }
    if (pts) study(p.shards >= 7 ? 9000 : 4200);
    s.paint = paint;
  });
}
const pick = (a) => a[(Math.random() * a.length) | 0];
const hello = () => { const t = new Date().getHours(); return t >= 5 && t < 11 ? '좋은 아침이야!' : t >= 11 && t < 17 ? '반가워, 같이 놀자!' : '오늘도 재밌었어?'; };
let taps = 0, lastTap = 0, quizAt = -1e9;
// 부위별 반응. 캐릭터마다 대사가 다르면 이름으로 적는다
const TOUCH = {
  nose: { act: 'sneeze', sfx: 'sneeze', fx: 'dot', say: '에, 에, 에취!' },
  handL: { act: 'hand', sfx: 'stroke', fx: 'heart', say: '손 잡았다!' },
  handR: { act: 'hand', sfx: 'stroke', fx: 'heart', say: '손 잡았다!' },
  foot: { act: 'stomp', sfx: 'giggle', fx: 'star', say: '발가락 간지러워!' },
  ear: { act: 'ears', sfx: 'pop', fx: 'star', mong: '내 머리 폭신폭신하지?', bolt: '쫑긋! 다 들려!', star: '내 뿔은 반짝반짝해!' },
  tail: { act: 'wag', sfx: 'stroke', fx: 'heart', mong: '무지개 목도리 멋지지?', bolt: '꼬리가 살랑살랑!', star: '꼬리가 찰랑찰랑!' },
};
const TALENT = {
  mong: { act: 'float', sfx: 'float', icon: '☁️', name: '둥실 뜨기', say: '둥실둥실, 하늘을 난다!' },
  bolt: { act: 'run', sfx: 'run', icon: '💨', name: '달리기', say: '번개처럼 달린다!' },
  star: { act: 'twinkle', sfx: 'magic', icon: '🌟', name: '별 뿌리기', say: '반짝반짝, 별을 뿌려 줄게!' },
};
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
    return btn('', [thumb(id, 0, 'dim'), '?', h('small', {}, canHatch() ? '알을 깨워 줘!' : '아직 알이야')], () => { if (canHatch()) { m.close(); eggs(); } else { sfx('nope'); toast('무지개 칸을 반 채우면 만날 수 있어!'); speak('무지개 칸을 반 채우면 만날 수 있어!'); } }); });
  const m = modal(h('h2', {}, '무지개 친구들'), h('div', { class: 'gal' }, cards), btn('big', '닫기', () => m.close()));
  m.el.firstChild.classList.add('book'); m.el.style.touchAction = 'pan-y'; m.el.querySelectorAll('*').forEach((e) => { e.style.touchAction = 'pan-y'; });
}
