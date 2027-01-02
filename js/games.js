// 돌보기 속 학습 놀이 4가지
import { store, pet, change, mark, weigh, save, daily } from './store.js';
import { sfx, speak, hush } from './audio.js';
import { h, btn, screen, $ui, view, say, bubble, hideBubble, shuffle, choose, josa } from './ui.js';
import { PETS } from './pets.js';
import { RAINBOW } from './rig.js';
import { COUNT, SINO, UNIT, numStrokes } from './nums.js';
import { BY, ORDER } from './data.js';
import { mountTracer, LEVELS } from './trace.js';
import { goHome } from './home.js';

const set = () => store.settings, easy = () => set().level === 'easy';
const back = () => { const b = btn('sq', '🏠', () => { hush(); goHome(); }, '집으로'); b.style.cssText = 'position:absolute'; return b; };
function dots(n) { const e = h('div', { class: 'prog' }, Array.from({ length: n }, () => h('i'))); return { e, set: (k) => [...e.children].forEach((c, i) => c.classList.toggle('on', i < k)) }; }
const okOf = (id) => store.stats[id]?.ok || 0;
const PRAISE = ['최고야!', '와, 잘했어!', '정답!', '멋지다!', '딩동댕!'];
const praise = () => PRAISE[(Math.random() * PRAISE.length) | 0];
// 놀이 끝: 점수를 들고 집으로
function finish(s, pts, line) {
  sfx('win'); view.confetti(); view.play('happy'); say(line); change('energy', -5); save();
  s.later(() => goHome(pts), 2400);
}

// ---------- 밥 주기: 숫자 ----------
export function feed() {
  const P = PETS[store.cur], learn = set().num, ROUNDS = learn ? 2 : 1;
  view.place(0.5, 0.68, view.land ? 0.46 : 0.36);
  screen((s) => {
    view.study = learn ? 0.5 : 0; const pr = dots(ROUNDS); $ui.append(back(), pr.e); let round = 0;
    const next = () => {
      if (round >= ROUNDS) return finish(s, 2, '아, 배부르다! 고마워');
      // 처음에는 1~3, 익숙해지면 부모가 정한 범위까지
      const done = [1, 2, 3].reduce((a, n) => a + okOf('n' + n), 0), top = Math.min(set().numMax, done < 4 ? 3 : done < 9 ? 5 : 10);
      const n = learn ? +weigh(Array.from({ length: top }, (_, i) => 'n' + (i + 1))).slice(1) : 3;
      const [emo, name] = P.foods[(Math.random() * P.foods.length) | 0], fav = emo === P.food[0];
      let cnt = 0, lock = false, bad = 0; const auto = !learn || easy();
      const marks = h('div', { class: 'dots' }, Array.from({ length: n }, () => h('s', {}, emo)));
      const ask = h('div', { class: 'ask b', onclick: () => tell() }, learn ? [emo, h('span', { class: 'n' }, String(n)), n <= 5 && set().level !== 'hard' ? marks : null, '🔊'] : [emo, '냠냠!']);
      const tell = () => say(learn ? `${name} ${UNIT[n]} 개 줘!` : `${name} 먹고 싶어!`);
      const tray = h('div', { class: 'tray' }); $ui.append(ask, tray);
      const total = Math.min(12, n + (learn ? 2 : 0));
      const eat = (el) => {
        if (lock) return; const r = el.getBoundingClientRect(); el.classList.add('gone'); view.play('open'); lock = auto && cnt + 1 >= n; cnt++; const k = cnt;
        view.fly(emo, r.left + r.width / 2, r.top + r.height / 2, view.mouth.x, view.mouth.y, 0.35, 54, () => {
          if (!s.live) return; view.play('eat'); sfx('yum'); view.spark('dot', view.mouth.x, view.mouth.y, 7, { v: 90, s: 5, col: '#ffc078', life: 0.6 });
          if (fav) view.spark('heart', view.mouth.x, view.mouth.y - 30, 2, { v: 60, up: 90, g: -20, s: 14, col: '#ff6b9d' });
          if (learn) { sfx('count', k - 1); speak(COUNT[k] || ''); marks.children[k - 1]?.classList.add('on'); }
          if (auto && k >= n) s.later(end, 900);
        });
      };
      for (let i = 0; i < total; i++) tray.append(food(emo, name, eat));
      const end = () => { tray.remove(); fin?.remove(); hideBubble(); if (!learn) return good(0); quiz(); };
      const good = (miss) => { change('food', 28); change('fun', 4); round++; pr.set(round); if (learn) mark('n' + n, !miss && !bad); ask.remove(); s.later(next, 1500); };
      const quiz = () => {
        ask.remove(); say('나 몇 개 먹었지?', '나 몇 개 먹었지?', 6000);
        const opts = shuffle([n, ...shuffle([n - 1, n + 1, n + 2, n - 2].filter((x) => x > 0 && x <= 10)).slice(0, 2)]);
        choose(s, opts.map((v) => ({ v, html: String(v) })), n, { wrong: (it, m) => say(m > 1 ? `${emo} 하나씩 세어 보자` : '음, 다시 세어 볼까?', m > 1 ? COUNT.slice(1, n + 1).join(', ') : '다시 세어 볼까'), ok: (miss) => { sfx('stroke'); view.play('happy'); view.spark('star', view.box.x, view.box.y, 14); say(`${n}! ${praise()}`, `${COUNT[n]}! ${praise()}`); good(miss); } });
      };
      // 보통·어려움: 아이가 스스로 "다 줬어요"를 누른다
      let fin = null;
      if (!auto) {
        fin = btn('big', '다 줬어요', () => {
          if (lock || !cnt) return;
          if (cnt === n) { lock = true; tray.remove(); fin.remove(); view.play('happy'); view.spark('star', view.box.x, view.box.y, 14); say(`${n}! ${praise()}`, `${COUNT[n]}! ${praise()}`); good(0); } else if (cnt < n) { bad++; view.play('think'); sfx('nope'); say('조금 더 줘!'); } else { bad++; lock = true; view.play('think'); sfx('nope'); say('어, 너무 많아! 다시 해 보자'); s.later(() => { tray.remove(); fin.remove(); ask.remove(); mark('n' + n, false); next(); }, 2200); }
        }); fin.style.cssText = `position:absolute;right:16px;top:38%`; $ui.append(fin);
      }
      tell();
    };
    next();
  });
}
// 끌어다 먹이기 (톡 눌러도 먹음)
function food(emo, name, eat) {
  const el = h('button', { class: 'food', 'aria-label': name }, emo); let d = null;
  el.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, m: 0 }; el.setPointerCapture(e.pointerId); el.classList.add('drag'); view.play('open'); });
  el.addEventListener('pointermove', (e) => { if (!d) return; const x = e.clientX - d.x, y = e.clientY - d.y; d.m = Math.max(d.m, Math.hypot(x, y)); el.style.transform = `translate(${x}px,${y}px) scale(1.15)`; if (!view.act) view.play('open'); });
  const up = (e) => {
    if (!d) return; const far = Math.hypot(e.clientX - view.box.x, e.clientY - view.box.y), tap = d.m < 14; d = null; el.classList.remove('drag');
    if (e.type === 'pointerup' && (tap || far < view.box.r * 1.5)) eat(el); el.style.transform = '';
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter') eat(el); });
  return el;
}

// ---------- 씻기기: 색깔 ----------
export const COLORS = [['red', '빨간', '#ff5a5f'], ['yellow', '노란', '#ffd93b'], ['blue', '파란', '#3f8cff'], ['green', '초록', '#3fc46f'], ['orange', '주황', '#ff9430'], ['purple', '보라', '#a75cf0'], ['pink', '분홍', '#ff8fc4']];
export function wash() {
  const learn = set().color; view.place(0.5, 0.72, view.land ? 0.52 : 0.4);
  screen((s) => {
    view.study = learn ? 0.5 : 0; const ROUNDS = 3, pr = dots(ROUNDS); $ui.append(back(), pr.e); view.lock = true; view.uy = 0; view.vy = 0; let round = 0, last = '';
    const NEED = 24;
    const next = () => {
      if (round >= ROUNDS) return rinse();
      const known = COLORS.slice(0, 4).filter((c) => okOf(c[0]) > 0).length, pool = COLORS.slice(0, easy() && known < 4 ? 4 : 7), ids = pool.map((c) => c[0]).filter((x) => x !== last);
      const want = weigh(ids), col = pool.find((c) => c[0] === want); last = col[0]; const say1 = () => say(`${col[1]} 거품으로 씻겨줘!`);
      const opts = shuffle([col, ...shuffle(pool.filter((c) => c !== col)).slice(0, 2)]);
      const item = (c) => ({ v: c[0], label: c[1] + ' 비누', html: h('span', {}, '🧼'), style: `--c:${c[2]};border-radius:50%` });
      if (learn) { say1(); choose(s, opts.map(item), col[0], { cls: 'soap', wrong: (it) => { const c = COLORS.find((x) => x[0] === it.v); say(`이건 ${c[1]}색! ${col[1]}색을 찾아봐`); }, ok: (miss) => { mark(col[0], !miss); sfx('stroke'); rub(col); } }); } else { const box = h('div', { class: 'pick' }, opts.map((c) => { const o = item(c); return h('button', { class: 'b soap', 'aria-label': o.label, style: o.style, onclick: () => { box.remove(); rub(c); } }, o.html); })); $ui.append(box); say('무슨 색 거품이 좋아?'); }
    };
    const rub = (col) => {
      say('쓱싹쓱싹 문질러줘!'); let n = 0, on = false, lx = 0, ly = 0, over = false; const fill = h('i'), bar = h('div', { class: 'bar', style: `--c:${col[2]}` }, fill); $ui.append(bar);
      const put = (e) => { if (over) return; const b = view.box, x = (e.clientX - b.x) / b.r, y = (e.clientY - b.y) / b.r; if (Math.hypot(x, y) > 1.15 || Math.hypot(e.clientX - lx, e.clientY - ly) < 16) return; lx = e.clientX; ly = e.clientY; view.foam.push({ x: x * 0.94, y: y * 0.94, s: 13 + Math.random() * 17, col: col[2] }); sfx('bub'); n++; fill.style.width = Math.min(100, (n / NEED) * 100) + '%'; if (n % 9 === 0) view.play('tickle'); if (n >= NEED) { over = true; view.onDown = view.onMove = view.onUp = null; bar.remove(); round++; pr.set(round); change('clean', 14); say(praise()); view.play('happy'); s.later(next, 1300); } };
      view.onDown = (e) => { on = true; lx = -99; put(e); return true; }; view.onMove = (e) => { if (on) put(e); return true; }; view.onUp = () => { on = false; return true; };
    };
    const rinse = () => {
      say('이제 물로 헹궈줘!'); const sh = h('div', { class: 'shower' }, '🚿'); $ui.append(sh); let on = false, over = false; const start = view.foam.length || 1;
      const mv = (x, y) => { sh.style.left = x + 'px'; sh.style.top = y + 'px'; }; mv(view.box.x + view.box.r * 0.9, view.box.y - view.box.r * 0.7);
      const go = (e) => { if (over) return; mv(e.clientX, e.clientY - 20); view.spark('drop', e.clientX, e.clientY, 3, { v: 60, a: 1.57, up: -60, g: 500, col: '#6cc8ff', s: 9, life: 0.6, spread: 60 }); const b = view.box; view.foam.forEach((f) => { if (Math.hypot(b.x + f.x * b.r - e.clientX, b.y + f.y * b.r - e.clientY) < 74) f.gone = true; }); if (Math.random() < 0.3) sfx('bub'); if (view.foam.filter((f) => !f.gone).length <= start * 0.1) { over = true; view.foam.forEach((f) => { f.gone = true; }); view.onDown = view.onMove = view.onUp = null; sh.remove(); change('clean', 100); view.dirty = false; view.play('shake', () => s.live && finish(s, 2, '뽀득뽀득, 반짝반짝!')); view.spark('drop', b.x, b.y, 30, { v: 320, col: '#8fd8ff', s: 10 }); } };
      view.onDown = (e) => { on = true; go(e); return true; }; view.onMove = (e) => { if (on) go(e); return true; }; view.onUp = () => { on = false; return true; };
    };
    next();
  });
}

// ---------- 글자·숫자 고르기 ----------
// 쉬운 글자부터 시작해 익힌 만큼 새 글자가 하나씩 늘어난다
export function pool() {
  const got = ORDER.filter((x) => okOf(x) + okOf('w' + x) >= 2).length, base = { easy: 5, normal: 8, hard: 12 }[set().level] || 5;
  const a = ORDER.slice(0, Math.min(ORDER.length, base + got)), D = daily(); for (const x of [D.main, D.review]) if (x && !a.includes(x)) a.push(x);
  if (set().digits) for (let i = 1; i <= Math.min(9, set().numMax); i++) a.push('d' + i);
  return a;
}
export const sayOf = (id) => (id[0] === 'd' ? SINO[+id.slice(1)] : BY[id].say), chOf = (id) => (id[0] === 'd' ? id.slice(1) : id);

// ---------- 마법 배우기: 따라 쓰기 ----------
export function magic() {
  screen((s) => {
    view.study = 0.9; const ROUNDS = 2, pr = dots(ROUNDS); $ui.append(back(), pr.e); let round = 0, prev = '', land = view.land;
    const spot = () => view.place(land ? 0.22 : 0.5, land ? 0.86 : 0.965, land ? 0.42 : 0.25);
    const next = () => {
      if (round >= ROUNDS) { view.place(0.5, 0.8, 0.44); change('fun', 15); return finish(s, 2, '나 마법사 됐어!'); }
      const id = weigh(pool().map((x) => 'w' + x).filter((x) => x !== prev)).slice(1); prev = 'w' + id;
      const board = h('div', { class: 'board' }); let size = 0;
      const fit = () => { const W = innerWidth, H = innerHeight; land = W > H; spot(); size = land ? Math.min(H - 120, W * 0.54) : Math.min(W - 40, H * 0.54); board.style.cssText = `width:${size}px;height:${size}px;` + (land ? `right:${Math.max(84, W * 0.09)}px;top:${(H - size) / 2 + 26}px` : `left:${(W - size) / 2}px;top:${Math.max(92, H * 0.1)}px`); };
      fit(); addEventListener('resize', fit); s.off.push(() => removeEventListener('resize', fit));
      const ask = h('div', { class: 'ask b', onclick: () => say2() }, h('span', { class: 'n' }, chOf(id)), '🔊'); const say2 = () => speak(`${josa(sayOf(id), '을', '를')} 써 보자!`);
      $ui.append(ask, board); say2(); const lv = { easy: 'easy', normal: 'normal', hard: 'hard' }[set().level] || 'easy';
      const tr = mountTracer(board, id[0] === 'd' ? numStrokes(+id.slice(1)) : BY[id].strokes, { ...LEVELS[lv], onStroke: () => sfx('stroke'), onRetry: () => { view.play('think'); say('천천히 한 번 더!'); }, onDone: ({ stars }) => {
        if (!s.live) return; mark('w' + id, true); const r = board.getBoundingClientRect(); removeEventListener('resize', fit); board.remove(); ask.remove(); tr.destroy(); sfx('magic'); round++; pr.set(round);
        view.fly(chOf(id), r.left + r.width / 2, r.top + r.height / 2, view.box.x, view.box.y, 0.7, size * 0.55, () => {
          if (!s.live) return; view.play('cast'); view.white = 0.45; const l = BY[id], n = +id.slice(1), what = l ? l.emoji : PETS[store.cur].food[0].repeat(Math.min(n, 5)) + (n > 5 ? '\n' : '');
          const x = innerWidth * (land ? 0.62 : 0.5), y = innerHeight * 0.4; s.later(() => { view.spark('star', x, y, 34, { v: 340, s: 17 }); sfx('win'); show(l ? l.emoji : null, l ? l.word : COUNT[n], n, x, y); speak(l ? `${l.say}! ${l.word}!` : `${SINO[n]}! ${COUNT[n]}!`); }, 550);
        });
      } });
      s.off.push(() => tr.destroy());
    };
    const show = (emo, word, n, x, y) => {
      const e = h('div', { style: `position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%);text-align:center;animation:pop .35s;pointer-events:none;width:min(86vw,460px)` }, h('div', { style: `font-size:${emo ? 'min(38vw,190px)' : 'min(13vw,64px)'};line-height:1.15` }, emo || PETS[store.cur].food[0].repeat(n)), h('div', { class: 'name', style: 'font-size:46px' }, word));
      $ui.append(e); s.later(() => { e.remove(); next(); }, 2600);
    };
    next();
  });
}

// ---------- 방울 놀이: 듣고 찾기 ----------
export function balls() {
  const learn = set().listen; view.place(0.5, view.land ? 0.97 : 0.95, view.land ? 0.34 : 0.27);
  screen((s) => {
    view.study = learn ? 0.9 : 0; const ROUNDS = learn ? 5 : 1, pr = dots(ROUNDS); $ui.append(back(), pr.e); let round = 0, list = [], prev = '';
    const make = (txt, col, id) => { const W = innerWidth, sz = Math.min(W, innerHeight) * (learn ? 0.215 : 0.17); const el = h('button', { class: 'ball', 'aria-label': txt || '방울', style: `width:${sz}px;height:${sz}px;font-size:${sz * 0.56}px;--c:${col}` }, h('span', {}, txt)); $ui.append(el); return { el, id, sz, ph: Math.random() * 6 }; };
    s.loop((t) => { t /= 1000; list.forEach((b) => { const top = Math.max(100, innerHeight * 0.13); b.el.style.transform = `translate(${b.x + Math.sin(t * 0.9 + b.ph) * 16}px,${Math.max(top, b.y + Math.cos(t * 1.1 + b.ph) * 18)}px)`; }); });
    const lay = () => { const W = innerWidth, H = innerHeight, n = list.length, cols = learn ? (W > H ? n : Math.ceil(n / 2)) : (W > H ? 5 : 3), rows = Math.ceil(n / cols), y0 = Math.max(110, H * 0.15), y1 = H * (view.land ? 0.62 : 0.64); list.forEach((b, i) => { const c = i % cols, r = (i / cols) | 0, inRow = Math.min(cols, n - r * cols); b.x = ((c + 0.5) / inRow) * (W - 40) + 20 - b.sz / 2; b.y = y0 + ((r + 0.5) / rows) * (y1 - y0) - b.sz / 2; }); };
    addEventListener('resize', lay); s.off.push(() => removeEventListener('resize', lay));
    const pop = (b) => { const r = b.el.getBoundingClientRect(); sfx('pop'); view.spark('dot', r.left + r.width / 2, r.top + r.height / 2, 16, { v: 260, s: 8 }); view.spark('star', r.left + r.width / 2, r.top + r.height / 2, 6); b.el.remove(); list = list.filter((x) => x !== b); };
    const next = () => {
      if (round >= ROUNDS) { change('fun', 28); return finish(s, 2, '아, 재밌었다! 또 하자'); }
      if (!learn) { for (let i = 0; i < (view.land ? 15 : 12); i++) { const b = make('', RAINBOW[i % 7]); b.el.addEventListener('pointerdown', () => { if (!list.includes(b)) return; pop(b); if (i % 3 === 0) view.play('jump'); if (!list.length) { round++; pr.set(1); s.later(next, 700); } }); list.push(b); } lay(); say('방울을 터뜨려줘!'); return; }
      const all = pool(), id = weigh(all.filter((x) => x !== prev)); prev = id; const n = { easy: 3, normal: 4, hard: 6 }[set().level] || 3;
      const ids = shuffle([id, ...shuffle(all.filter((x) => x !== id && sayOf(x) !== sayOf(id))).slice(0, n - 1)]), cols = shuffle(RAINBOW); let miss = 0, lock = false;
      const tell = () => say(`${sayOf(id)} 방울 터뜨려줘!`, `${sayOf(id)}, 어디 있을까?`, 4500);
      const ask = h('div', { class: 'ask b', onclick: tell }, '🔊 잘 들어봐'); $ui.append(ask);
      ids.forEach((x, i) => { const b = make(chOf(x), cols[i], x); b.el.addEventListener('pointerdown', () => { if (lock) return; if (x === id) { lock = true; mark(id, !miss); pop(b); view.play('happy'); say(`${chOf(id)}! ${praise()}`, `${sayOf(id)}! ${praise()}`); round++; pr.set(round); s.later(() => { list.forEach((q) => q.el.remove()); list = []; ask.remove(); next(); }, 1700); } else { miss++; sfx('nope'); view.play('think'); b.el.classList.remove('bad'); void b.el.offsetWidth; b.el.classList.add('bad'); say(`이건 ${chOf(x)}`, `이건 ${sayOf(x)}. ${sayOf(id)}, 찾아보자`); if (miss >= 2) list.find((q) => q.id === id).el.classList.add('hint'); } }); list.push(b); });
      lay(); tell();
    };
    next();
  });
}
