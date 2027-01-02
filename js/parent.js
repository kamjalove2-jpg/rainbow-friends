// 부모 모드
import { store, save, replaceAll, reset, pet, today, leftSec, saveOk, studyShare, daily, todayPlay } from './store.js';
import { h, btn, modal, $over, view, screen, $ui, toast, thumb, petName } from './ui.js';
import { sfx, hush, speak, koVoices, pickVoice, applyVolume, addClip, clipCount } from './audio.js';
import { PETS, IDS } from './pets.js';
import { ORDER } from './data.js';
import { COLORS } from './games.js';
import { goHome } from './home.js';

const framed = self !== top; // 미리보기(다른 페이지 안)에서는 파일 저장이 막혀 있음

export function parentGate() {
  const a = 3 + ((Math.random() * 6) | 0), b = 5 + ((Math.random() * 5) | 0), r = a + b;
  const opts = [r, r + 1, r - 1, r + 2].sort(() => Math.random() - 0.5);
  const m = modal(h('h2', {}, '어른만 들어갈 수 있어요'), h('p', {}, `${a} + ${b} = ?`), h('div', { class: 'row' }, opts.map((v) => btn('big', String(v), () => { m.close(); if (v === r) parent(); }))), btn('sq', '✕', () => m.close(), '닫기'));
}

export let inParent = false;
export function parent() {
  hush(); inParent = true; const S = store.settings, box = h('div', { class: 'par' }); $over.append(box);
  const close = () => { inParent = false; box.remove(); save(); goHome(); };
  const row = (t, sub, el) => h('div', { class: 'set' }, h('span', {}, t, sub && h('small', {}, sub)), el);
  const seg = (k, opts, fn) => { const e = h('div', { class: 'seg' }, opts.map(([v, t]) => h('button', { class: S[k] === v ? 'on' : '', 'aria-pressed': S[k] === v, onclick: () => { S[k] = v; save(); [...e.children].forEach((c, i) => { c.className = opts[i][0] === v ? 'on' : ''; c.setAttribute('aria-pressed', opts[i][0] === v); }); fn && fn(v); } }, t))); return e; };
  const OX = [[true, '켜기'], [false, '끄기']], pb = (t, f, c = '') => h('button', { class: 'pb ' + c, onclick: f }, t);
  const draw = () => {
    const p = pet(), used = Math.round((store.play[today()] || 0) / 60), left = leftSec();
    const name = h('input', { type: 'text', maxlength: 8, value: store.child, placeholder: '예: 하늘', 'aria-label': '아이 이름', oninput: (e) => { store.child = e.target.value.trim(); save(); } });
    const pn = p && p.stage ? h('input', { type: 'text', maxlength: 8, value: petName(), 'aria-label': '캐릭터 이름', oninput: (e) => { p.name = e.target.value.trim(); save(); } }) : null;
    const vs = koVoices(), voice = h('select', { 'aria-label': '목소리', onchange: (e) => { S.voice = e.target.value; save(); pickVoice(); speak('안녕! 나랑 놀자'); } }, h('option', { value: '' }, '자동'), vs.map((v) => h('option', { value: v.voiceURI, selected: v.voiceURI === S.voice }, v.name)));
    const st = (id, t) => { const s = store.stats[id] || { ok: 0, ng: 0 }, n = s.ok + s.ng; return h('div', { class: !n ? '' : s.ok >= 3 && s.ok > s.ng * 2 ? 'good' : s.ng >= s.ok && n > 1 ? 'weak' : '' }, t, h('small', {}, n ? `${s.ok}/${n}` : '-')); };
    const file = (fn, multi) => { const i = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { try { await fn(i.files[0]); } catch (e) { toast(e.message || '읽을 수 없는 파일이에요'); } i.value = ''; } }); return i; };
    const fb = file(async (f) => { const j = JSON.parse(await f.text()); if (j.app !== 'rainbow-friends') throw new Error('무지개 친구들 백업 파일이 아니에요'); replaceAll(j.data); toast('불러왔어요'); draw(); });
    const fv = file(async (f) => { const j = JSON.parse(await f.text()); if (j.app !== 'hangul-friends') throw new Error('한글 친구들 백업 파일이 아니에요'); let n = 0; const { BY } = await import('./data.js');
      for (const v of [...(j.recs || []).map((r) => [BY[r.id]?.say, r.data]), ...(j.voices || []).map((r) => [r.key.replace(/^V:/, ''), r.data])]) if (v[0] && v[1]) { await addClip(v[0], await (await fetch(v[1])).blob()); n++; } toast(n ? `목소리 ${n}개를 가져왔어요` : '백업 안에 목소리가 없어요'); draw(); });
    box.replaceChildren(h('div', {},
      h('header', {}, h('h1', {}, '부모 모드'), pb('놀이로 돌아가기', close, 'main')),
      saveOk ? null : h('p', { style: 'color:#c92a2a' }, '이 브라우저에 저장할 수 없어요. 사생활 보호 모드를 끄고 다시 열어 주세요.'),
      h('h2', {}, '이름'), row('아이 이름', '캐릭터가 이름을 불러줘요. 이 기기에만 저장돼요.', name), pn && row('캐릭터 이름', null, pn),
      h('h2', {}, '놀이 시간'), row('하루 사용시간', `오늘 ${used}분 놀았어요` + (left === Infinity ? '' : ` · ${Math.max(0, Math.ceil(left / 60))}분 남음`), seg('limit', [[10, '10분'], [20, '20분'], [30, '30분'], [0, '제한 없음']], draw)),
      left !== Infinity && row('오늘만 더 놀기', null, pb('10분 추가', () => { store.bonus = { [today()]: (store.bonus[today()] || 0) + 10 }; save(); draw(); })),
      row('성장 속도', '하루 10분 기준: 빠름 2일, 보통 3일, 느림 5일쯤', seg('grow', [['fast', '빠름'], ['normal', '보통'], ['slow', '느림']])),
      h('h2', {}, '학습'), row('오늘의 글자', `쉬운 글자부터 하루에 하나씩 바뀌어요.${daily().review ? ` 어제의 글자 ${daily().review}도 복습해요.` : ''} 오늘의 놀이는 ${todayPlay()[1]}예요.`, h('b', { style: 'font-size:34px;color:#e8447f' }, daily().main)), row('공부 비중', `놀이가 부족한 만큼 짧은 글자 문제와 글자 그림을 권해요. 오늘은 ${Math.round(studyShare() * 100)}%쯤 공부했어요.`, seg('mix', [[15, '적게 15%'], [30, '보통 30%'], [45, '많이 45%']])), row('난이도', '쉬움은 힌트가 많고, 어려움은 획 순서까지 봐요.', seg('level', [['easy', '쉬움'], ['normal', '보통'], ['hard', '어려움']])),
      row('숫자 범위', '처음에는 1~3으로 시작해 조금씩 늘어나요.', seg('numMax', [[5, '1~5'], [10, '1~10']])),
      row('밥 주기 · 숫자 세기', null, seg('num', OX)), row('목욕 · 색깔', null, seg('color', OX)), row('마법 · 따라 쓰기', '끄면 마법 버튼이 사라져요.', seg('write', OX)), row('방울 · 듣고 찾기', null, seg('listen', OX)), row('글자 놀이에 숫자도 넣기', null, seg('digits', OX)),
      h('h2', {}, '배운 것'), h('p', { style: 'margin:0 0 10px;color:#6b5f8c' }, '한 번에 맞힌 횟수 / 전체. 초록은 익숙함, 분홍은 연습 중이에요.'),
      h('p', {}, '듣고 찾기'), h('div', { class: 'learn' }, ORDER.map((x) => st(x, x)), [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n <= S.numMax).map((n) => st('d' + n, String(n)))),
      h('p', {}, '따라 쓰기'), h('div', { class: 'learn' }, ORDER.map((x) => st('w' + x, x)), [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n <= S.numMax).map((n) => st('wd' + n, String(n)))),
      h('p', {}, '수 세기'), h('div', { class: 'learn' }, Array.from({ length: S.numMax }, (_, i) => st('n' + (i + 1), String(i + 1)))),
      h('p', {}, '색깔'), h('div', { class: 'learn' }, COLORS.map((c) => st(c[0], h('span', { style: `display:inline-block;width:24px;height:24px;border-radius:50%;background:${c[2]}`, title: c[1] })))),
      h('h2', {}, '소리'), row('소리', null, seg('sound', OX, () => hush())), row('소리 크기', null, seg('vol', [['normal', '보통'], ['loud', '크게'], ['max', '아주 크게']], () => { applyVolume(); sfx('win'); })), row('캐릭터 목소리', '캐릭터마다 다른 목소리로 말해요. 이름이 들어간 말은 아래 기기 목소리로 읽어요.', seg('pack', OX, () => hush())), row('기기 목소리', vs.length ? '아이패드 설정에서 고품질 한국어 음성을 받으면 여기에 나와요.' : '이 기기에서 한국어 음성을 찾지 못했어요.', voice),
      row('한글 친구들 목소리 가져오기', `학습앱의 전체 백업 파일을 고르세요. 지금 ${clipCount()}개`, h('div', { class: 'seg' }, pb('파일 고르기', () => fv.click()), fv)),
      h('h2', {}, '캐릭터'), row('모습과 동작 미리 보기', '키우는 기록은 바뀌지 않아요.', pb('미리 보기', () => { box.remove(); gallery(); })),
      h('h2', {}, '백업'), row('기록 저장', '다른 기기로 옮기거나 보관할 때 써요.', h('div', { class: 'seg' }, framed ? null : pb('파일로 저장', saveBackup), pb('불러오기', () => fb.click()), fb)),
      row('처음부터 다시', '키운 친구와 배운 기록이 모두 지워져요.', pb('모두 지우기', () => { const m = modal(h('h2', {}, '정말 지울까요?'), h('p', {}, '키운 친구와 배운 기록이 사라지고 되돌릴 수 없어요.'), h('div', { class: 'row' }, btn('big', '취소', () => m.close()), btn('', h('span', { style: 'display:block;padding:14px 24px;color:#c92a2a' }, '지우기'), () => { reset(); m.close(); close(); }))); }, 'red'))));
  };
  draw();
}

async function saveBackup() {
  const name = `rainbow-backup-${today()}.json`, blob = new Blob([JSON.stringify({ app: 'rainbow-friends', v: 1, at: new Date().toISOString(), data: store })], { type: 'application/json' }), f = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// 모든 캐릭터·단계·동작 미리 보기
function gallery() {
  let id = store.cur || 'mong', g = 2;
  screen(() => {
    inParent = true; view.nightTo = 0; view.mood = 'open'; view.dirty = false; view.place(0.5, 0.72, 0.44); const upd = () => { view.set(id, g); [...ids.children].forEach((b, i) => { b.style.background = IDS[i] === id ? '#ffe58a' : ''; }); [...gs.children].forEach((b, i) => { b.style.background = i === g ? '#ffe58a' : ''; }); };
    const st = 'padding:8px 14px;font-size:20px;border-radius:18px', mk = (t, f) => { const b = btn('', t, f); b.style.cssText = st; return b; };
    const ids = h('div', { class: 'row' }, IDS.map((i) => mk(PETS[i].name, () => { id = i; upd(); }))), gs = h('div', { class: 'row' }, ['아기', '어린이', '완전체'].map((t, i) => mk(t, () => { g = i; upd(); })));
    const acts = h('div', { class: 'row' }, [['인사', 'wave'], ['점프', 'jump'], ['춤', 'dance'], ['한 바퀴', 'spin'], ['필살기', 'special'], ['간지럼', 'tickle'], ['갸우뚱', 'think'], ['하품', 'yawn']].map(([t, a]) => mk(t, () => view.play(a))));
    $ui.append(h('div', { style: 'display:grid;gap:10px;padding-right:64px' }, ids, gs), h('div', { class: 'dock' }, acts)); const x = btn('sq', '✕', () => { inParent = false; goHome(); }, '닫기'); x.style.cssText = 'position:absolute;right:14px;top:max(12px,env(safe-area-inset-top))'; $ui.append(x);
    view.onTap = () => view.play('love'); upd();
  });
}
