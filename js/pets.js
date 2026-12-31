// 캐릭터 그리기. g = 0 아기, 1 어린이, 2 완전체
import { RAINBOW as RB, frame, rot, child, light, dark, mix, star, boltShape, pt, proj, dir } from './rig.js';
import { MORE } from './pets2.js';

const D = Math.PI / 180;
// 손가락으로 만질 수 있는 부위: [이름, 좌표계, 위치, 반지름, 앞에서만 보이는지]
export const spots = (p, list) => { p.spots = list.filter(([, f, , , front]) => !front || dir(f, [0, 0, 1])[2] > 0.25).map(([n, f, v, r]) => { const q = proj(pt(f, v)); return [n, q[0], q[1], r]; }); };

// ---- 얼굴 부품 ----
function eye(c, p, o) {
  const { w = 10, h = 14, col = '#5a3fb0', side = 1, cool = 0, lash = 0 } = o;
  const ink = '#2a1c48', kind = p.eye;
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (kind === 'dizzy') {
    c.fillStyle = '#fff'; c.strokeStyle = ink; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, w * 1.15, 0, 7); c.fill(); c.stroke();
    c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * 0.36 - p.t * 9 * side, q = (i / 40) * w; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); return;
  }
  if (kind === 'happy' || kind === 'sleep' || p.blink > 0.85) {
    c.strokeStyle = ink; c.lineWidth = 3.4; c.beginPath();
    if (kind === 'happy') c.arc(0, h * 0.45, w * 0.95, Math.PI * 1.12, Math.PI * 1.88); else c.arc(0, -h * 0.3, w * 0.95, Math.PI * 0.14, Math.PI * 0.86);
    c.stroke();
    if (lash) { c.lineWidth = 2; c.beginPath(); c.moveTo(side * w * 0.9, 1); c.lineTo(side * (w + 4), kind === 'happy' ? 5 : -2); c.stroke(); }
    return;
  }
  c.save(); c.scale(1, 1 - p.blink * 0.9);
  c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, 7); c.save(); c.clip();
  const g = c.createLinearGradient(0, -h, 0, h); g.addColorStop(0, ink); g.addColorStop(0.45, dark(col, 0.45)); g.addColorStop(1, light(col, 0.35));
  c.fillStyle = g; c.fillRect(-w, -h, w * 2, h * 2);
  c.fillStyle = ink; c.beginPath(); c.ellipse(p.lx * w * 0.2, p.ly * h * 0.15 - 1, w * 0.46, h * 0.5, 0, 0, 7); c.fill();
  c.fillStyle = light(col, 0.7); c.globalAlpha *= 0.55; c.beginPath(); c.ellipse(0, h * 0.68, w * 0.55, h * 0.2, 0, 0, 7); c.fill(); c.globalAlpha /= 0.55;
  if (cool) { c.fillStyle = o.lid; c.beginPath(); c.moveTo(-side * w * 1.2, -h * 0.5); c.lineTo(side * w * 1.2, -h * 0.72); c.lineTo(side * w * 1.2, -h * 1.3); c.lineTo(-side * w * 1.2, -h * 1.3); c.fill(); }
  if (kind === 'sad') { c.fillStyle = o.lid || '#fff'; c.beginPath(); c.moveTo(-side * w * 1.2, -h * 1.1); c.lineTo(side * w * 1.2, -h * 0.35); c.lineTo(side * w * 1.2, -h * 1.4); c.lineTo(-side * w * 1.2, -h * 1.4); c.fill(); }
  if (kind === 'sleepy') { c.fillStyle = o.lid || '#fff'; c.fillRect(-w, -h, w * 2, h * 1.05); c.fillStyle = ink; c.fillRect(-w, -1, w * 2, 2.6); }
  c.restore();
  c.fillStyle = '#fff';
  if (kind === 'spark') { c.save(); c.translate(-w * 0.2, -h * 0.25); star(c, w * 0.72, 0.42, 4); c.fill(); c.restore(); } else if (kind !== 'sleepy') { c.beginPath(); c.ellipse(-w * 0.32, -h * 0.4, w * 0.33, h * 0.27, 0, 0, 7); c.fill(); }
  c.beginPath(); c.arc(w * 0.36, h * 0.36, w * 0.17, 0, 7); c.fill();
  if (cool) { c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.moveTo(-side * w * 0.95, -h * 0.56); c.lineTo(side * w * 1.1, -h * 0.84); c.stroke(); }
  if (lash) { c.strokeStyle = ink; c.lineWidth = 2.4; c.beginPath(); c.moveTo(side * w * 0.8, -h * 0.55); c.quadraticCurveTo(side * w * 1.3, -h * 0.65, side * (w + 6), -h * 0.95); c.moveTo(side * w * 0.96, -h * 0.2); c.lineTo(side * (w + 5), -h * 0.4); c.stroke(); }
  c.restore();
}

function mouth(c, p, s = 1, fang = 0) {
  const o = p.mouth; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#5a2b4d'; c.lineWidth = 2.4;
  if (o > 0.12) {
    const w = 9 * s * (0.8 + o * 0.35), hh = 15 * s * o;
    c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, 2.5, w, 0); c.bezierCurveTo(w, hh * 1.3, -w, hh * 1.3, -w, 0); c.closePath();
    c.fillStyle = '#8f2f55'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff8fa8'; c.beginPath(); c.ellipse(0, hh * 1.05, w * 0.7, hh * 0.5, 0, 0, 7); c.fill();
    if (fang) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-w * 0.75, 0); c.lineTo(-w * 0.5, 5); c.lineTo(-w * 0.25, 1); c.moveTo(w * 0.75, 0); c.lineTo(w * 0.5, 5); c.lineTo(w * 0.25, 1); c.fill(); }
    c.restore(); c.stroke();
  } else if (p.eye === 'sad') { c.beginPath(); c.arc(0, 7 * s, 6 * s, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); } else {
    c.beginPath(); c.moveTo(-8 * s, 0); c.quadraticCurveTo(-4 * s, 6 * s, 0, 0.5); c.quadraticCurveTo(4 * s, 6 * s, 8 * s, 0); c.stroke();
    if (fang) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(3, 2.5); c.lineTo(5, 7); c.lineTo(7, 2); c.fill(); }
  }
}
const cheek = (col) => (c) => { const g = c.createRadialGradient(0, 0, 1, 0, 0, 10); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 10, 7, 0, 0, 7); c.fill(); };
export const smudge = (c) => { c.fillStyle = 'rgba(120,85,50,.42)'; [[0, 0, 9, 6], [7, 5, 5, 4], [-7, 4, 4, 3]].forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x, y, a, b, 0.3, 0, 7); c.fill(); }); };
export const goldStar = (r) => (c) => { star(c, r); c.lineJoin = 'round'; c.strokeStyle = '#b9770e'; c.lineWidth = 2.6; c.stroke(); c.fillStyle = '#ffd43b'; c.fill(); c.fillStyle = '#fff3bf'; c.save(); c.translate(-r * 0.15, -r * 0.15); star(c, r * 0.45); c.fill(); c.restore(); };

export function face(r, head, p, o) {
  const { lon = 23, lat = -2, mLat = -26, mPart = head, mLon = 0 } = o;
  for (const s of [-1, 1]) {
    r.decal(head, s * (lon + 17) * D, (lat - 17) * D, cheek(o.cheek || '#ff8fb1'));
    r.decal(head, s * lon * D, lat * D, (c) => eye(c, p, { ...o.eye, side: s }));
  }
  p.mouthAt = r.decal(mPart, mLon, mLat * D, (c) => mouth(c, p, o.ms || 1, o.fang));
}

// ---- 몽실이: 무지개 목도리를 두른 아기 구름 ----
function mong(r, p, g) {
  const B = p.B, t = p.t, W = '#eef4ff', low = '#c9d8fb', breathe = Math.sin(t * 2) * 1.2, n = g === 0 ? 0.8 : 1;
  const H = child(B, rot(p.hy * 0.5, p.hp * 0.5, p.hr * 0.6), [0, -40, 0]);
  const puff = [
    [[-36, -110, -6], 35], [[37, -108, -6], 34], [[0, -124 - breathe, -8], 40], [[-64, -78, -4], 32 + breathe * 0.4], [[64, -78, -4], 32 + breathe * 0.4],
    [[-38, -44, -4], 34], [[38, -44, -4], 34], [[-34, -92, -40], 36], [[34, -92, -40], 36], [[0, -60, -40], 44], [[0, -38, 8], 36]];
  if (g) puff.push([[-22, -150, -12], 20], [[16, -156 - breathe, -12], 24]); else puff.push([[8, -158, -8], 15]);
  const body = r.blob(H, puff, W, { low, line: '#7f95d1', z: 0 });
  // 얼굴이 놓이는 가운데 공 (윤곽선 없이)
  const e = r.ell(H, [0, -80, 6], [60, 56, 54]), c = r.c;
  const facePart = r.add(1, () => { const G = c.createRadialGradient(e.x - 16, e.y - 22, 4, e.x, e.y, 60); G.addColorStop(0, '#ffffff'); G.addColorStop(0.7, W); G.addColorStop(1, W + '00'); c.fillStyle = G; r.oval(e); c.fill(); });
  Object.assign(facePart, { f: H, p: [0, -80, 6], r: [60, 56, 54] });
  if (p.dirty) { r.decal(facePart, -0.75, 0.55, smudge); r.decal(facePart, 0.8, -0.55, smudge); }
  face(r, facePart, p, { lon: 23, lat: 1, mLat: -17, eye: { w: 10.5 / n, h: 14 / n, col: '#3f7be0', lid: W }, ms: 1.05 });
  // 발과 손
  for (const s of [-1, 1]) {
    r.ball(B, [s * 26, -10 - (p.step * s > 0 ? Math.abs(p.step) * 12 : 0), 16], [18, 11, 21], '#a9c1ff', { line: '#6f86cc' });
    const l = s < 0 ? p.al : p.ar;
    r.ball(H, [s * (76 + l * 14), -58 - l * 46, 26], 14.5, W, { line: '#7f95d1', bias: 20 });
  }
  // 목도리
  r.ring(H, -43, 80, 60, g ? 22 : 17, RB, { z: 30 });
  const sw = Math.sin(t * 2.2) * 5 + p.sway * 14;
  const L = g ? 40 : 26;
  r.ribbon(H, [[36, -44, 56], [40 + sw * 0.3, -44 + L * 0.5, 62], [44 + sw, -44 + L, 60]], (u) => (g ? 11 : 8.5) + u * 3, RB, {});
  r.ball(H, [36, -44, 57], g ? 10 : 8, '#ffd43b', { bias: 60, gloss: 0.7 });
  if (g >= 1) r.decal({ f: H, p: [16, -156, -12], r: [24, 24, 24], kids: r.add(24, () => {}).kids }, 0.2, 0.1, goldStar(g === 2 ? 15 : 11));
  if (g === 2) {
    const arc = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8); arc.push([Math.cos(a) * 112, -62 - Math.sin(a) * (138 + Math.sin(t * 2) * 3), -46]); }
    r.ribbon(H, arc, () => 17, RB, { seg: 5 });
    for (const s of [-1, 1]) r.blob(H, [[[s * 112, -56, -44], 20], [[s * 128, -50, -42], 14], [[s * 98, -48, -40], 15]], '#ffffff', { low, line: '#7f95d1' });
  }
  p.headAt = [H, [0, -92, 0], 72];
  spots(p, [['nose', H, [0, -82, 62], 10, 1], ['handL', H, [-76 - p.al * 14, -58 - p.al * 46, 26], 19], ['handR', H, [76 + p.ar * 14, -58 - p.ar * 46, 26], 19], ['foot', B, [-26, -8, 18], 19], ['foot', B, [26, -8, 18], 19], ['ear', H, [6, -160, -10], 25], ['tail', H, [43, -44 + L * 0.7, 60], 19, 1]]);
}

// ---- 번개랑: 무지개 번개 갈기를 가진 늑대 ----
function bolt(r, p, g) {
  const B = p.B, t = p.t, C = '#5566c9', L = '#edf0ff', DK = '#38449a', br = Math.sin(t * 2) * 1;
  const H = child(B, rot(p.hy, p.hp, p.hr), [0, -92, 4]);
  const k = g === 0 ? 1.06 : 1;
  const body = r.ball(B, [0, -50, -4], [38 + br * 0.5, 47, 37], C);
  r.ball(B, [0, -58, 17], [27, 32 + br, 24], L, { line: '#8791cf' });
  if (p.dirty) r.decal(body, 1.0, -0.1, smudge);
  for (const s of [-1, 1]) {
    r.ball(B, [s * 32, -25, -2], [19, 24, 27], C);
    r.ball(B, [s * 36, -8, 22], [13, 8.5, 17], L, { line: '#8791cf' });
    const l = s < 0 ? p.al : p.ar, foot = [s * (17 + l * 30), -9 - l * 62 - (p.step * s > 0 ? Math.abs(p.step) * 14 : 0), 36 + l * 14];
    r.limb(B, [s * 17, -50, 24], foot, 11, 10, C, { bias: 8 });
    r.ball(B, foot, [13, 10, 15], L, { line: '#8791cf', bias: 12 });
  }
  // 번개 모양 꼬리
  const w = Math.sin(t * 3.2) * 8 + p.sway * 22, q = [0.6, 0.85, 1.12][g];
  r.ribbon(B, [[0, -22, -32], [26 * q + w * 0.3, -30 * q, -48], [50 * q + w * 0.6, -62 * q, -56], [62 * q + w, -104 * q, -54], [50 * q + w * 1.3, -140 * q, -48]],
    (u) => (g ? 1 : 0.75) * (6 + 34 * u * (1 - u) ** 0.75 * 1.25), RB, { line: '#3b3f86' });
  // 갈기: 머리 뒤에서 뻗는 무지개 뿔
  const rows = g === 0 ? [[5, 48, 18, 9, -8]] : g === 1 ? [[9, 54, 28, 12, -8]] : [[11, 58, 42, 13, -6], [9, 50, 56, 15, -24]];
  rows.forEach(([n, r0, len, wd, z], ri) => {
    for (let i = 0; i < n; i++) {
      const a = (g === 0 ? -150 + (i * 120) / (n - 1) : -205 + (i * 230) / (n - 1)) * D, fl = 1 + 0.1 * Math.sin(t * 6 + i * 1.7) + p.power * 0.35;
      const x = Math.cos(a), y = Math.sin(a), col = RB[(i + ri * 3) % 7], m = r0 + len * 0.45 * fl, e = r0 + len * fl, b = (i % 2 ? 1 : -1) * wd * 0.35;
      // 지그재그 두 마디
      r.limb(H, [x * (r0 - 22), -128 + y * (r0 - 22), z], [x * m - y * b, -128 + y * m + x * b, z - 5], wd, wd * 0.72, col, { bias: -6 });
      r.limb(H, [x * m - y * b, -128 + y * m + x * b, z - 5], [x * e + y * b, -128 + y * e - x * b, z - 12], wd * 0.72, 1, col, { bias: -5 });
    }
  });
  const head = r.ball(H, [0, -128, 8], [47 * k, 42 * k, 41 * k], C, { bias: 6 });
  for (const s of [-1, 1]) {
    r.limb(H, [s * 27, -157, 6], [s * (39 + p.ear * 5), -197 + p.ear * 12, 0], 14, 2.5, C, { bias: 2 });
    r.limb(H, [s * 28, -158, 15], [s * (37 + p.ear * 5), -186 + p.ear * 12, 9], 7.5, 1.5, '#ffb3cf', { bias: 6, line: DK });
  }
  // 얼굴 가면 무늬
  for (const s of [-1, 1]) r.decal(head, s * 27 * D, -14 * D, (c) => { c.fillStyle = L; c.beginPath(); c.ellipse(0, 0, 20, 22, s * 0.3, 0, 7); c.fill(); });
  r.decal(head, 0, 42 * D, (c) => { boltShape(c, g ? 1.15 : 0.9); c.lineJoin = 'round'; c.strokeStyle = '#b9770e'; c.lineWidth = 2.6; c.stroke(); c.fillStyle = p.power > 0.1 ? '#fff9db' : '#ffd43b'; c.fill(); });
  const muz = r.ball(H, [0, -112, 45], [20, 14.5, 17], L, { line: '#8791cf', bias: 14 });
  r.decal(muz, 0, 38 * D, (c) => { c.fillStyle = '#2a1c48'; c.beginPath(); c.ellipse(0, 0, 7.5, 5, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.globalAlpha *= 0.7; c.beginPath(); c.ellipse(-2, -1.6, 2.2, 1.2, 0, 0, 7); c.fill(); });
  face(r, head, p, { lon: 25, lat: 1, cheek: '#ff9bbd', mPart: muz, mLat: -14, ms: 0.85, fang: 1, eye: { w: g ? 9.5 : 10.5, h: g ? 12.5 : 14, col: '#ffb020', cool: g === 2 ? 1 : 0, lid: C } });
  if (g >= 1) {
    r.ring(B, -88, 30, 30, 9, ['#ffd43b', '#fab005'], { z: 26, line: '#a86a08' });
    r.ball(B, [0, -78, 38], g === 2 ? 11 : 8.5, '#3fd0ff', { gloss: 0.9, bias: 6, line: '#1a6f9c' });
  }
  if (g === 2) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) r.limb(B, [s * 34, -84 + i * 7, -2], [s * (56 + i * 5), -96 + i * 15, -10], 8, 1, RB[i * 2], {});
  p.headAt = [H, [0, -128, 8], 50];
  spots(p, [['nose', H, [0, -119, 62], 12, 1], ['handL', B, [-17 - p.al * 30, -9 - p.al * 62, 36], 17], ['handR', B, [17 + p.ar * 30, -9 - p.ar * 62, 36], 17], ['foot', B, [-38, -9, 24], 15], ['foot', B, [38, -9, 24], 15], ['ear', H, [-35, -184, 3], 19], ['ear', H, [35, -184, 3], 19], ['tail', B, [48 * q, -62 * q, -56], 22], ['tail', B, [58 * q, -112 * q, -54], 24]]);
}

// ---- 별하: 오로라 갈기의 유니콘 ----
function star3(r, p, g) {
  const B = p.B, t = p.t, W = '#fbf3ff', ln = '#a98bd0', PK = '#ffd3e6', br = Math.sin(t * 2) * 0.8;
  const H = child(B, rot(p.hy, p.hp, p.hr), [0, -88, 22]);
  const body = r.ball(B, [0, -58, -12], [31 + br, 28 + br, 44], W, { line: ln });
  for (const s of [-1, 1]) r.decal(body, s * 100 * D, 8 * D, goldStar(g ? 10 : 7));
  if (p.dirty) { r.decal(body, 0.9, 0.1, smudge); r.decal(body, -1.3, -0.4, smudge); }
  for (const s of [-1, 1]) for (const z of [18, -40]) {
    const front = z > 0, l = front ? (s < 0 ? p.al : p.ar) : 0, st = p.step * s * (front ? 1 : -1) > 0 ? Math.abs(p.step) * 12 : 0;
    const f = [s * (16 + l * 14), -8 - l * 44 - st, z + 2 + l * 26];
    r.limb(B, [s * 15, -48, z], f, 11.5, 9.5, W, { line: ln });
    r.ball(B, [f[0], f[1] + 2, f[2]], [11, 7.5, 12], '#ffc9e3', { line: '#c97aa6', bias: 2 });
  }
  const wv = (i, a = 5) => Math.sin(t * 2.4 - i * 0.9) * a + p.sway * i * 7, q = [0.7, 1, 1.25][g];
  // 꼬리
  r.ribbon(B, [[0, -68, -50], [10 + wv(1), -80 * (0.8 + q * 0.2), -72], [24 * q + wv(2), -62, -92 * q], [34 * q + wv(3, 8), -28, -98 * q], [56 * q + wv(4, 10), -12, -94 * q]],
    (u) => q * (5 + 30 * u * (1 - u) ** 0.8 * 1.3), RB, { line: '#8a63b8' });
  r.limb(B, [0, -66, 14], [0, -104, 26], 20, 17, W, { line: ln });
  const head = r.ball(H, [0, -130, 32], [40, 37, 36], W, { line: ln, bias: 8 });
  const muz = r.ball(H, [0, -113, 60], [22, 15, 16], PK, { line: '#c98bb0', bias: 14 });
  for (const s of [-1, 1]) {
    r.decal(muz, s * 24 * D, 26 * D, (c) => { c.fillStyle = '#c0668f'; c.beginPath(); c.ellipse(0, 0, 2.2, 1.6, 0, 0, 7); c.fill(); });
    r.limb(H, [s * 25, -155, 24], [s * (35 + p.ear * 6), -183 + p.ear * 10, 20], 10, 2, W, { line: ln });
    r.limb(H, [s * 26, -156, 31], [s * (33 + p.ear * 6), -175 + p.ear * 10, 27], 5, 1.2, '#ffb3cf', { line: ln, bias: 4 });
  }
  // 갈기: 양옆으로 흐르는 띠
  for (const s of [-1, 1]) {
    r.ribbon(H, [[s * 4, -164, 18], [s * 30 + wv(1, 2), -160, 0], [s * 47 * (0.8 + q * 0.2) + wv(2, 3), -128, -8], [s * 44 * q + wv(3, 5), -92, -14], [s * 58 * q + wv(4, 7), -62 - (1 - q) * 30, -20]],
      (u) => q * (7 + 25 * u * (1 - u) * 1.5), s > 0 ? RB : [...RB].reverse(), { line: '#8a63b8', bias: 4 });
  }
  r.ribbon(H, [[-2, -166, 20], [-14, -172, 40], [-27 + wv(1, 1.5), -156, 58], [-34 + wv(2, 2), -142, 56]], (u) => 9.5 * (1 - u * 0.75), RB, { line: '#8a63b8', bias: 16 });
  // 뿔
  const hl = [22, 36, 50][g], a = [4, -163, 40], b = [6, -163 - hl, 40 + hl * 0.3];
  r.limb(H, a, b, 8.5, 1.5, '#ffd43b', { line: '#b9770e', bias: 14 });
  for (let i = 1; i < (g === 0 ? 3 : 5); i++) { const u = i / (g === 0 ? 3 : 5), m = (j) => a[j] + (b[j] - a[j]) * u; r.ball(H, [m(0), m(1), m(2)], [8.8 * (1 - u * 0.8), 2, 8.8 * (1 - u * 0.8)], g === 2 ? RB[i] : '#fff3bf', { line: '#d59a1c', bias: 16 }); }
  face(r, head, p, { lon: 29, lat: 3, cheek: '#ff9cc6', mPart: muz, mLat: -26, ms: 0.75, eye: { w: 9.5, h: 13.5, col: '#b04be0', lash: 1, lid: W } });
  if (g === 2) {
    const fl = Math.sin(t * 3) * 0.16 + p.flap;
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const an = (-66 + i * 21 - fl * 40) * D, L = 112 - i * 11, x = Math.cos(an), y = Math.sin(an), w = 12, o = [s * 26, -76 + i * 2.5, -16 - i * 2];
      const P = (u, v) => [o[0] + s * (x * u - y * v), o[1] + y * u + x * v, o[2] - u * 0.3];
      r.plate(B, [P(0, -4), P(L * 0.55, -w), P(L * 0.95, -w * 0.5), P(L, w * 0.2), P(L * 0.8, w * 0.8), P(L * 0.35, w * 0.7)], light(RB[(i + 4) % 7], 0.35), { curve: 1, to: '#ffffff', line: '#9a7cc8', bias: -i });
    }
  }
  p.headAt = [H, [0, -130, 32], 46];
  spots(p, [['nose', H, [0, -117, 76], 13, 1], ['handL', B, [-16 - p.al * 14, -8 - p.al * 44, 20 + p.al * 26], 16], ['handR', B, [16 + p.ar * 14, -8 - p.ar * 44, 20 + p.ar * 26], 16], ['foot', B, [-16, -8, -38], 15], ['foot', B, [16, -8, -38], 15], ['ear', H, [5, -163 - hl * 0.5, 45], 19], ['tail', B, [28 * q, -50, -94 * q], 26], ['tail', B, [48 * q, -18, -96 * q], 24]]);
}

export const PETS = {
  mong: {
    name: '몽실이', kind: '무지개 목도리 구름', draw: mong, food: ['🍓', '딸기'], foods: [['🍓', '딸기'], ['🍎', '사과'], ['🍌', '바나나']], yaw: 0.12, h: [170, 182, 208],
    sky: ['#8fd3ff', '#d9f3ff', '#fff6e0'], hill: ['#b9ecc4', '#8bdc9b', '#6cc97f'], night: ['#1b2559', '#3b4a94', '#6f7cc4'], egg: ['#eef6ff', '#8fc7ff'], hi: '안녕! 나는 구름이야',
  },
  bolt: {
    name: '번개랑', kind: '무지개 번개 늑대', draw: bolt, food: ['🍖', '고기'], foods: [['🍖', '고기'], ['🍎', '사과'], ['🐟', '물고기']], yaw: -0.3, h: [186, 205, 236],
    sky: ['#4b4fb8', '#b07be0', '#ffc59e'], hill: ['#8d86d8', '#6a68bf', '#5a8f8b'], night: ['#0f1440', '#2a2c78', '#5a4b9c'], egg: ['#6d7de0', '#ffd43b'], hi: '아우! 나는 번개처럼 빨라',
  },
  star: {
    name: '별하', kind: '오로라 갈기 유니콘', draw: star3, food: ['🍎', '사과'], foods: [['🍎', '사과'], ['🥕', '당근'], ['🍓', '딸기']], yaw: 0.5, h: [186, 200, 214],
    sky: ['#c9a7ff', '#ffd1ec', '#fff3d6'], hill: ['#f3c6ee', '#c8b2f5', '#9fd8c9'], night: ['#231a56', '#4e3a97', '#a06cc0'], egg: ['#fff0fb', '#d38bff'], hi: '반가워! 내 갈기 예쁘지',
  },
  ...MORE,
};
export const IDS = Object.keys(PETS);
