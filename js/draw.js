// 그림 그리기: 글자를 쓰면 그림으로 변해 색칠하는 글자 그림, 친구 색칠, 마음대로 그리기, 그림 전시회
import { store, change, mark, weigh, save, needStudy, daily } from './store.js';
import { sfx, hush, speak, who, loadPack } from './audio.js';
import { h, btn, screen, $ui, view, say, modal, toast, josa, hideBubble, shuffle } from './ui.js';
import { PETS, IDS } from './pets.js';
import { Rig, rot, frame, RAINBOW as RB, mix } from './rig.js';
import { BY, syllableStrokes } from './data.js';
import { mountTracer, LEVELS } from './trace.js';
import { pool } from './games.js';
import { idb } from './db.js';
import { goHome } from './home.js';

const S = 900; // 그림 한 장의 크기(가로·세로)
const COLS = [...RB.map((c, i) => [c, ['빨강', '주황', '노랑', '초록', '파랑', '남색', '보라'][i]]), ['#ff9ecb', '분홍'], ['#9a5b32', '갈색'], ['#33284d', '검정']];
const STAMPS = ['⭐', '❤️', '🌸', '🦋', '☀️', '☁️', '🍓', '👑'];
const pick = (a) => a[(Math.random() * a.length) | 0], canvas = (w = S, k = S) => h('canvas', { width: w, height: k });
const home = (f) => { const b = btn('sq', '🏠', f, '집으로'); b.style.position = 'absolute'; return b; };

// ---------- 무엇을 그릴까 ----------
export function drawMenu() {
  screen(() => {
    view.nightTo = 0; view.mood = 'spark'; view.place(0.5, 0.64, view.land ? 0.44 : 0.36); view.play('happy'); say('무슨 그림을 그릴까?');
    const tile = (e, t, f) => btn('mode m3', [h('span', {}, e), t], () => { hush(); f(); }), gal = btn('sq', '🖼️', gallery, '그림 전시회'); gal.style.cssText = 'position:absolute;right:max(14px,env(safe-area-inset-right));width:76px;height:76px;font-size:42px';
    $ui.append(home(() => { hush(); goHome(); }), gal, h('div', { class: 'ask b' }, '🎨 그림 그리기'), h('div', { class: 'dock' }, tile('가', '글자 그림', letterPick), tile('🐾', '친구 색칠', friendPick), tile('🖍️', '마음대로', () => paint({}))));
  });
}
// 글자 셋 가운데 마음에 드는 그림을 고른다. 덜 익힌 글자가 더 자주 나온다
function letterPick() {
  screen((s) => {
    view.place(0.5, 0.62, view.land ? 0.42 : 0.34); say('무슨 그림을 그릴까?'); const list = []; let left = pool().filter((x) => BY[x]);
    const star = daily().main; if (left.includes(star)) { list.push(star); left = left.filter((x) => x !== star); } // 오늘의 글자는 꼭 나온다
    while (list.length < 3 && left.length) { const id = weigh(left.map((x) => 'w' + x)).slice(1); list.push(id); left = left.filter((x) => x !== id); }
    $ui.append(home(drawMenu), h('div', { class: 'dock' }, shuffle(list).map((id) => btn('mode m3' + (id === star ? ' today' : ''), [h('span', {}, BY[id].emoji), h('b', {}, id)], () => { hush(); letterDraw(id); }, BY[id].word))));
    s.later(() => view.play('think'), 1500);
  });
}
function letterDraw(id) {
  const L = BY[id], go = () => paint({ art: emojiArt(L.emoji), cap: `${id} ${L.word}`, letter: id, intro: ['글자가 그림으로 변했다!', `${L.say}! ${L.word}!`, '예쁘게 색칠해 줘!'] });
  store.settings.write ? trace(L.strokes, id, josa(L.say, '을', '를') + ' 써 보자!', () => { mark('w' + id, true); go(); }) : go();
}
function friendPick() {
  const ids = IDS.filter((i) => store.pets[i]?.stage), go = (id) => {
    const q = store.pets[id], sy = PETS[id].name[0], next = () => paint({ art: petArt(id, q.stage - 1), cap: q.name || PETS[id].name, intro: ['예쁘게 색칠해 줘!'] });
    store.settings.write ? trace(syllableStrokes(sy), sy, josa(sy, '을', '를') + ' 써 보자!', () => { mark('s' + sy, true); next(); }, drawMenu, id) : next();
  };
  ids.forEach(loadPack);
  if (ids.length < 2) return go(ids[0]);
  screen(() => {
    view.hid = true; speak('누구를 색칠할까?'); const box = h('div', { class: 'gal friends' }, ids.map((id) => { const c = petArt(id, store.pets[id].stage - 1); return btn('', [c, store.pets[id].name || PETS[id].name], () => { hush(); go(id); }); }));
    $ui.append(home(drawMenu), h('div', { class: 'ask b' }, '누구를 색칠할까?'), box);
  });
}

// ---------- 글자 쓰기 ----------
function trace(strokes, ch, line, then, leave = drawMenu, by = null) {
  screen((s) => {
    view.study = 1; view.mood = 'open'; const board = h('div', { class: 'board' }), tell = () => { who.id = by; speak(line); who.id = null; }; // by: 그 글자를 읽어 줄 친구
    const fit = () => { const W = innerWidth, H = innerHeight, land = W > H, z = land ? Math.min(H - 120, W * 0.54) : Math.min(W - 40, H * 0.54); view.place(land ? 0.22 : 0.5, land ? 0.86 : 0.965, land ? 0.42 : 0.25); board.style.cssText = `width:${z}px;height:${z}px;` + (land ? `right:${Math.max(84, W * 0.09)}px;top:${(H - z) / 2 + 26}px` : `left:${(W - z) / 2}px;top:${Math.max(92, H * 0.1)}px`); };
    fit(); addEventListener('resize', fit); s.off.push(() => removeEventListener('resize', fit));
    $ui.append(home(leave), h('div', { class: 'ask b', onclick: tell }, h('span', { class: 'n' }, ch), '🔊'), board); tell();
    const tr = mountTracer(board, strokes, { ...(LEVELS[store.settings.level] || LEVELS.easy), onStroke: () => sfx('stroke'), onRetry: () => { view.play('think'); say('천천히 한 번 더!'); }, onDone: () => { if (!s.live) return; sfx('magic'); view.play('cast'); view.white = 0.5; const r = board.getBoundingClientRect(); view.spark('star', r.left + r.width / 2, r.top + r.height / 2, 34, { v: 340, s: 17 }); s.later(then, 700); } });
    s.off.push(() => tr.destroy());
  });
}

// ---------- 밑그림: 원래 색 그림과 옅은 회색 그림 ----------
function emojiArt(e) { const cv = canvas(), c = cv.getContext('2d'); c.font = '610px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5b4594'; c.fillText(e, S / 2, S / 2 + 20); return cv; }
function petArt(id, g) {
  const cv = canvas(), c = cv.getContext('2d'), r = new Rig(c), k = 3.05 * [1.02, 1, 0.98][g]; c.translate(S / 2, 780); c.scale(k, k);
  PETS[id].draw(r, { B: frame(rot(PETS[id].yaw * 0.7, -0.07, 0)), t: 1, hy: 0, hp: 0, hr: 0, al: 0, ar: 0.85, step: 0, sway: 0, ear: 0, flap: 0, power: 0, blink: 0, lx: 0, ly: 0, mouth: 0.4, eye: 'open' }, g); r.flush(); return cv;
}
function ghost(art) {
  const cv = canvas(), c = cv.getContext('2d'); c.drawImage(art, 0, 0); const im = c.getImageData(0, 0, S, S), d = im.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const y = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, v = 255 - (255 - y) * (y < 105 ? 0.62 : 0.2); d[i] = v; d[i + 1] = v - 1; d[i + 2] = Math.min(255, v + 5); }
  c.putImageData(im, 0, 0); return cv;
}
// 친구가 그려 주는 낙서: 한붓그리기 점 목록 (-1~1)
const ring = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((i / n) * Math.PI * 2)), sin = Math.sin, cos = Math.cos;
const DOODLE = [
  [ring(40, (a) => [sin(a) ** 3, -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16])],
  [ring(10, (a) => { const k = Math.round(a / 0.6283) % 2 ? 0.45 : 1; return [sin(a) * k, -cos(a) * k]; })],
  [ring(70, (a) => { const k = 0.62 + 0.36 * cos(a * 5); return [sin(a) * k, -cos(a) * k]; }), ring(14, (a) => [sin(a) * 0.2, cos(a) * 0.2])],
  [ring(24, (a) => [sin(a) * 0.5, cos(a) * 0.5]), ...Array.from({ length: 8 }, (_, i) => [[sin(i * 0.785) * 0.66, cos(i * 0.785) * 0.66], [sin(i * 0.785), cos(i * 0.785)]])],
  [ring(24, (a) => [sin(a) * 0.9, cos(a) * 0.9]), [[-0.32, -0.32], [-0.32, -0.12]], [[0.32, -0.32], [0.32, -0.12]], Array.from({ length: 11 }, (_, i) => [cos(0.3 + i * 0.254) * 0.5, sin(0.3 + i * 0.254) * 0.5])],
  [ring(40, (a) => [cos(a) * 0.75 + (a > 2.7 && a < 3.6 ? -0.1 : 0), sin(a) * 0.45]), [[-0.72, 0], [-1, -0.38], [-1, 0.38], [-0.72, 0]], [[0.4, -0.12], [0.42, -0.1]]],
];

// ---------- 색칠하고 그리기 ----------
function paint({ art = null, cap = '', letter = '', intro = ['마음대로 그려 봐!'] }) {
  screen((s) => {
    view.mood = 'open'; view.study = 0; hideBubble();
    const base = art ? ghost(art) : canvas(), top = canvas(), c = top.getContext('2d'), board = h('div', { class: 'board paint' }, base, top), undo = [];
    let col = COLS[pick([0, 1, 3, 4, 6])][0], mode = art ? 'magic' : 'color', size = 1, stamp = '', strokes = 0, seen = 0, hue = 0, on = null, busy = false, saved = false;
    c.lineCap = c.lineJoin = 'round'; const SZ = [18, 40, 78];
    // 도구
    const strip = h('div', { class: 'strip' }), row = h('div', { class: 'strip' }), tools = h('div', { class: 'tools' }, strip, row);
    const sq = (e, f, aria) => btn('sq', e, f, aria), sizeB = sq(h('i', { class: 'nib' }), () => { size = (size + 1) % 3; paintTools(); }, '붓 굵기');
    const letB = sq('가', () => { show(tab === 'letter' ? 'color' : 'letter'); if (tab === 'letter') say('글자 도장을 콩 찍어 봐!'); }, '글자 도장'), stB = sq('⭐', () => show(tab === 'stamp' ? 'color' : 'stamp'), '그림 도장');
    const palB = sq('🐾', () => friend(), '친구가 그려 주기'), unB = sq('↩️', () => { if (busy || !undo.length) return; c.save(); c.globalCompositeOperation = 'copy'; c.drawImage(undo.pop(), 0, 0); c.restore(); sfx('pop'); }, '되돌리기'), okB = btn('big give', '✅ 다 했어!', () => finish());
    row.append(sizeB, letB, stB, palB, unB, okB); let tab = 'color';
    const show = (t) => {
      tab = t; view.study = t === 'letter' ? 0.6 : 0; letB.classList.toggle('pickd', t === 'letter'); stB.classList.toggle('pickd', t === 'stamp');
      if (t === 'color') {
        stamp = ''; strip.replaceChildren(...COLS.map(([k, n]) => { const b = h('button', { class: 'col', style: `--c:${k}`, 'aria-label': n, 'data-k': k, onclick: () => { mode = 'color'; col = k; sfx('tap'); speak(n + '!'); paintTools(); } }); return b; }),
          h('button', { class: 'col rb', 'aria-label': '무지개 붓', 'data-k': 'rainbow', onclick: () => { mode = 'rainbow'; sfx('magic'); speak('무지개 붓이다!'); paintTools(); } }),
          art ? h('button', { class: 'col ic', 'aria-label': '요술 붓', 'data-k': 'magic', onclick: () => { mode = 'magic'; sfx('magic'); speak('요술 붓이야! 문질러 봐!'); paintTools(); } }, '🪄') : '',
          h('button', { class: 'col ic', 'aria-label': '지우개', 'data-k': 'erase', onclick: () => { mode = 'erase'; sfx('tap'); paintTools(); } }, '🧽'));
      } else {
        const L = t === 'letter' ? [...new Set([letter, ...pool().filter((x) => BY[x])])].filter(Boolean).slice(0, 10) : [...new Set([...(letter ? [BY[letter].emoji] : []), PETS[store.cur].food[0], ...STAMPS])].slice(0, 9); stamp = L[0];
        strip.replaceChildren(...L.map((x) => h('button', { class: 'col ic st', 'data-k': x, 'aria-label': BY[x]?.say || x, onclick: () => { stamp = x; sfx('tap'); if (BY[x]) speak(BY[x].say + '!'); paintTools(); } }, x)));
      }
      paintTools(); fit();
    };
    const paintTools = () => { const k = tab === 'color' ? (mode === 'color' ? col : mode) : stamp; [...strip.children].forEach((b) => b.classList?.toggle('on', b.dataset?.k === k)); sizeB.firstChild.style.cssText = `width:${[12, 22, 36][size]}px;height:${[12, 22, 36][size]}px;background:${mode === 'color' ? col : 'var(--line)'}`; };
    const fit = () => {
      const W = innerWidth, H = innerHeight, land = W > H, th = tools.getBoundingClientRect().height + 30, z = Math.max(180, land ? Math.min(H - th - 26, W * 0.6) : Math.min(W - 32, H - th - 92 - Math.max(120, H * 0.19)));
      board.style.cssText = `width:${z}px;height:${z}px;` + (land ? `left:${Math.max(W * 0.36, (W - z) / 2 + W * 0.06)}px;top:${Math.max(12, (H - th - z) / 2)}px` : `left:${(W - z) / 2}px;top:${84}px`);
      land ? view.place(0.17, (H - th) / H, 0.4) : view.place(0.5, (H - th + 6) / H, Math.max(0.1, ((H - th - z - 92) / H) * 0.84)); view.bub = land ? null : { x: W / 2 + 34, y: 74 };
    };
    addEventListener('resize', fit); s.off.push(() => removeEventListener('resize', fit));
    $ui.append(home(async () => { hush(); if (strokes > 2) await keep(); goHome(strokes > 2 ? 1 : 0); }), board, tools); show('color');

    // 붓질
    const pos = (e) => { const r = top.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * S, ((e.clientY - r.top) / r.height) * S]; };
    const snap = () => { const q = canvas(); q.getContext('2d').drawImage(top, 0, 0); undo.push(q); if (undo.length > 7) undo.shift(); };
    const seg = (a, b, w = SZ[size]) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]); c.lineWidth = w; c.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
      if (mode === 'magic') { c.save(); c.beginPath(); const n = Math.max(1, Math.ceil(d / (w * 0.4))); for (let i = 0; i <= n; i++) { const x = a[0] + ((b[0] - a[0]) * i) / n, y = a[1] + ((b[1] - a[1]) * i) / n; c.moveTo(x + w, y); c.arc(x, y, w, 0, 7); } c.clip(); c.clearRect(0, 0, S, S); c.drawImage(art, 0, 0); c.restore(); return; }
      if (mode === 'rainbow') { hue = (hue + d / 90) % 7; const i = hue | 0; c.strokeStyle = mix(RB[i], RB[(i + 1) % 7], +(hue - i).toFixed(1)); } else c.strokeStyle = mode === 'erase' ? '#000' : col;
      c.beginPath(); c.moveTo(...a); c.lineTo(b[0] + 0.1, b[1]); c.stroke(); c.globalCompositeOperation = 'source-over';
    };
    const press = (p, e) => {
      const L = BY[stamp]; c.save(); c.translate(...p); c.rotate((Math.random() - 0.5) * 0.35); c.textAlign = 'center'; c.textBaseline = 'middle'; const z = [90, 140, 210][size];
      c.font = `${z}px ${L ? 'Jua,' : ''}"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; c.fillStyle = L ? (mode === 'color' ? col : pick(RB)) : '#000'; c.fillText(stamp, 0, 0); c.restore(); sfx('stamp'); view.spark('star', e.clientX, e.clientY, 6);
      if (L) { speak(L.say + '!'); view.play('hand'); }
    };
    top.addEventListener('pointerdown', (e) => { e.preventDefault(); if (on || busy || saved) return; snap(); const p = pos(e); if (tab !== 'color') { press(p, e); return count(); } on = { id: e.pointerId, p }; try { top.setPointerCapture(e.pointerId); } catch { /* 무시 */ } seg(p, p); });
    top.addEventListener('pointermove', (e) => { if (!on || e.pointerId !== on.id) return; e.preventDefault(); const ev = e.getCoalescedEvents?.(); for (const q of ev?.length ? ev : [e]) { const p = pos(q); if (Math.hypot(p[0] - on.p[0], p[1] - on.p[1]) < 2) continue; seg(on.p, p); on.p = p; } if (mode !== 'color' && Math.random() < 0.2) view.spark('star', e.clientX, e.clientY, 1, { v: 90, s: 9 }); });
    const up = (e) => { if (on && e.pointerId === on.id) { on = null; count(); } }; top.addEventListener('pointerup', up); top.addEventListener('pointercancel', up);
    const count = () => { strokes++; if (strokes - seen >= 7 && !view.act) { seen = strokes; view.play(pick(['happy', 'love', 'wave'])); if (tab !== 'letter') say(pick(['우와, 예쁘다!', '그 색깔 좋아!', '쓱쓱 싹싹, 재밌다!'])); } };

    // 친구가 옆에 하나 그려 준다
    const friend = () => {
      if (busy || saved) return; busy = true; snap(); say('나도 같이 그릴래!'); view.play('cast'); sfx('magic'); const D = pick(DOODLE), z = 70 + Math.random() * 45, x = pick([130, 770]) + (Math.random() - 0.5) * 60, y = 140 + Math.random() * 620, cc = pick(RB), pts = D.flatMap((l) => l.map((q, i) => [x + q[0] * z, y + q[1] * z, i === 0])); let i = 0, t0 = 0;
      s.loop((t) => { if (i >= pts.length) return; t0 ||= t; const to = Math.min(pts.length, Math.ceil(((t - t0) / 1500) * pts.length)); c.strokeStyle = cc; c.lineWidth = 15; for (; i < to; i++) if (!pts[i][2]) { c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke(); } if (i >= pts.length) { busy = false; strokes++; sfx('shard'); view.play('happy'); say('짜잔, 내가 그렸어!'); } });
    };

    // 완성: 밑그림과 색칠을 합쳐 저장
    const compose1 = () => { const q = canvas(), k = q.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, S, S); k.drawImage(base, 0, 0); k.globalCompositeOperation = 'multiply'; k.drawImage(top, 0, 0); k.globalCompositeOperation = 'source-over'; if (cap) { k.font = '64px Jua, sans-serif'; k.textAlign = 'center'; k.lineJoin = 'round'; k.lineWidth = 14; k.strokeStyle = '#fff'; k.strokeText(cap, S / 2, S - 34); k.fillStyle = '#5b4594'; k.fillText(cap, S / 2, S - 34); } return q; };
    const keep = async () => { if (saved) return null; saved = true; const q = compose1(), b = await new Promise((r) => q.toBlob(r, 'image/jpeg', 0.9)); try { await idb('img', 'readwrite', (o) => o.put({ b, cap, id: store.cur }, `pic:${Date.now()}`)); } catch { toast('그림을 저장할 수 없어요'); } return q; };
    const finish = () => {
      if (busy || saved) return; if (!strokes) { view.play('think'); return say(art ? '예쁘게 색칠해 줘!' : '마음대로 그려 봐!'); }
      const leave = async () => { hush(); await keep(); drawMenu(); }; // 글자를 쓰다 나가도 그림은 남긴다
      const last = async () => { const q = await keep(); if (q) result(q, letter); }, L = BY[letter], sy = L && L.kind === 'c' ? L.word[0] : '';
      // 자음에 익숙해지면 낱말의 첫 글자(ㄱ → 기)까지 써 본다
      // 마음대로 그린 그림에는 오늘 공부가 모자랄 때 글자를 하나 써서 이름표를 붙인다
      if (!art && store.settings.write && needStudy()) { const id = weigh(pool().filter((x) => BY[x]).map((x) => 'w' + x)).slice(1), M = BY[id]; cap = `${id} ${M.word}`; return trace(M.strokes, id, josa(M.say, '을', '를') + ' 써 보자!', async () => { mark('w' + id, true); const q = await keep(); if (q) result(q, id); }, leave); }
      if (sy && store.settings.write && (store.settings.level !== 'easy' || (store.stats['w' + letter]?.ok || 0) >= 2)) trace(syllableStrokes(sy), sy, josa(sy, '을', '를') + ' 써 보자!', () => { mark('s' + sy, true); last(); }, leave); else last();
    };
    intro.reduce((at, x) => { s.later(() => { if (!strokes || x !== intro.at(-1)) say(x); }, at); return at + 700 + x.length * 170; }, 350);
  });
}
function result(q, letter) {
  screen((s) => {
    view.mood = 'spark'; const L = BY[letter]; q.className = 'art'; const land = innerWidth > innerHeight; view.place(land ? 0.18 : 0.5, land ? 0.86 : 0.86, land ? 0.42 : 0.24);
    $ui.append(q, h('div', { class: 'dock' }, btn('big', '🎨 또 그리기', () => { hush(); drawMenu(); }), btn('big', '🏠 집으로', () => { hush(); goHome(3); }))); change('fun', 22); change('energy', -4); save();
    sfx('win'); view.confetti(); view.play('dance'); say('우와, 정말 멋진 그림이야!'); if (L) s.later(() => say(`${L.say}! ${L.word}!`), 2900); s.later(() => say('그림을 걸어 둘게!'), L ? 5600 : 3000);
  });
}

// ---------- 그림 전시회 ----------
async function gallery() {
  hideBubble();
  let list = []; try { const ks = await idb('img', 'readonly', (o) => o.getAllKeys()), vs = await idb('img', 'readonly', (o) => o.getAll()); list = ks.map((k, i) => [k, vs[i]]).filter(([k, v]) => String(k).startsWith('pic:') && v?.b).reverse(); } catch { /* 저장소 사용 불가 */ }
  if (!list.length) return say('아직 그림이 없어. 같이 그리자!'); speak('우리가 그린 그림이야!');
  const urls = [], url = (b) => { const u = URL.createObjectURL(b); urls.push(u); return u; }, close = () => { m.close(); urls.forEach((u) => URL.revokeObjectURL(u)); };
  const big = ([k, v]) => {
    const f = new File([v.b], '무지개그림.jpg', { type: 'image/jpeg' }), can = navigator.canShare?.({ files: [f] });
    const w = modal(h('img', { src: url(v.b), class: 'pic', alt: v.cap || '그림' }), h('div', { class: 'row' }, btn('sq', '✕', () => w.close(), '닫기'), can ? btn('sq', '📤', () => navigator.share({ files: [f] }).catch(() => {}), '사진으로 보내기') : null, btn('sq', '🗑️', () => { const a = modal(h('h2', {}, '이 그림을 지울까요?'), h('div', { class: 'row' }, btn('big', '아니요', () => a.close()), btn('', h('span', { style: 'display:block;padding:14px 24px;color:#c92a2a' }, '지우기'), async () => { await idb('img', 'readwrite', (o) => o.delete(k)); a.close(); w.close(); close(); gallery(); }))); }, '지우기')));
  };
  const m = modal(h('h2', {}, '🖼️ 그림 전시회'), h('div', { class: 'gal pics' }, list.map((x) => h('button', { class: 'b', 'aria-label': x[1].cap || '그림', onclick: () => big(x) }, h('img', { src: url(x[1].b), alt: '', loading: 'lazy' })))), btn('big', '닫기', close));
  m.el.firstChild.classList.add('book'); m.el.style.touchAction = 'pan-y'; m.el.querySelectorAll('*').forEach((e) => { e.style.touchAction = 'pan-y'; });
}
