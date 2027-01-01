// 두 번째 친구들 8마리. 그리는 방식은 pets.js와 같다 (g = 0 아기, 1 어린이, 2 완전체)
import { RAINBOW as RB, rot, child, light, dark, mix, star, pt, proj } from './rig.js';
import { face, spots, smudge, goldStar } from './pets.js';

const D = Math.PI / 180, S = Math.sin, C = Math.cos;
const feet = (r, p, x, z, size, col, line) => { for (const s of [-1, 1]) r.ball(p.B, [s * x, -8 - (p.step * s > 0 ? Math.abs(p.step) * 13 : 0), z], size, col, { line }); };
// 두 점 사이를 잇는 작은 뿔 줄(등지느러미)
const cone = (r, f, a, b, w, col, o = {}) => r.limb(f, a, b, w, 1.2, col, o);

// ---- 퐁퐁이: 색이 층층이 쌓인 무지개 젤리 ----
function pong(r, p, g) {
  const B = p.B, t = p.t, c = r.c, n = [0.84, 1, 1.06][g], jig = S(t * 3.2) * 2.4 + p.sway * 5, line = '#8a4fa8';
  const H = child(B, rot(p.hy * 0.4, p.hp * 0.4, p.hr * 0.6), [0, -10, 0]), R = [70 * n + jig * 0.5, 66 * n - jig * 0.5, 64 * n + jig * 0.5], P = [0, -66 * n - 2, 0];
  feet(r, p, 30, 26, [19, 10, 21], '#ff9ec2', '#b5507f');
  for (const s of [-1, 1]) { const l = s < 0 ? p.al : p.ar; r.limb(H, [s * 58 * n, -58 * n, 14], [s * (80 * n + l * 12), -48 * n - l * 52, 24], 13, 12, '#ffd9ec', { line, bias: 6 }); }
  // 무지개 층이 보이는 투명한 몸
  const e = r.ell(H, P, R);
  const body = r.add(e.z, () => {
    r.oval(e, 1.6); c.fillStyle = line; c.fill(); c.save(); r.oval(e, -1.4); c.clip();
    const y0 = e.y - e.b, h = (e.b * 2) / 7;
    for (let i = 0; i < 7; i++) { c.fillStyle = light(RB[i], 0.24); c.beginPath(); const w = (q) => S(q * 0.06 + t * 2.2 + i) * 2.6 + ((q - e.x) / e.a) ** 2 * -9 + 5; c.moveTo(e.x - e.a - 4, e.y + e.b + 9); for (let q = e.x - e.a - 4; q <= e.x + e.a + 4; q += 9) c.lineTo(q, y0 + i * h + (i ? w(q) : -9)); c.lineTo(e.x + e.a + 4, e.y + e.b + 9); c.fill(); }
    const G = c.createRadialGradient(e.x - e.a * 0.35, e.y - e.b * 0.45, 4, e.x, e.y, e.a * 1.12); G.addColorStop(0, 'rgba(255,255,255,.72)'); G.addColorStop(0.4, 'rgba(255,255,255,.16)'); G.addColorStop(0.8, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(90,30,120,.34)');
    c.fillStyle = G; c.fillRect(e.x - e.a - 4, e.y - e.b - 4, e.a * 2 + 8, e.b * 2 + 8);
    c.fillStyle = 'rgba(255,255,255,.8)'; [[0.62, 0.1, 5], [0.5, 0.5, 3.4], [-0.66, 0.36, 4.4], [-0.45, 0.68, 3]].forEach(([x, y, q], i) => { c.beginPath(); c.arc(e.x + x * e.a, e.y + (((y - t * 0.12 * (1 + i * 0.2)) % 1) + 1) % 1 * e.b * 1.5 - e.b * 0.6, q, 0, 7); c.fill(); });
    c.beginPath(); c.ellipse(e.x - e.a * 0.42, e.y - e.b * 0.6, e.a * 0.2, e.b * 0.09, -0.6, 0, 7); c.fill(); c.restore();
  });
  Object.assign(body, { f: H, p: P, r: R });
  // 꼭대기 물방울
  const ty = P[1] - R[1], w = S(t * 3.4) * 4 + p.sway * 9, th = [16, 25, 30][g];
  r.limb(H, [0, ty + 7, 0], [w * 0.7, ty - th * 0.6, 0], 17 * n, 8, light(RB[0], 0.24), { line, bias: -4 });
  r.ball(H, [w, ty - th, 0], g ? 11 : 8.5, light(RB[0], 0.24), { line, gloss: 0.9, bias: -2 });
  if (p.dirty) { r.decal(body, -0.8, 0.5, smudge); r.decal(body, 0.85, -0.5, smudge); }
  face(r, body, p, { lon: 21, lat: 6, mLat: -9, cheek: '#ff6fa6', eye: { w: 11, h: 14.5, col: '#c0499b', lid: '#fff2a8' }, ms: 1.1 });
  if (g >= 1) for (let i = 0; i < (g === 2 ? 7 : 3); i++) { const a = t * 0.8 + (i * 6.283) / (g === 2 ? 7 : 3), q = 96 + (i % 2) * 12; r.ball(B, [C(a) * q, -78 + S(t * 1.4 + i * 2) * 26, S(a) * q * 0.7], g === 2 ? 8.5 : 6.5, RB[(i * 2) % 7], { gloss: 0.9 }); }
  if (g === 2) { // 왕관
    r.ring(H, ty + 20, 37, 35, 12, ['#ffe066', '#fab005'], { z: 34, line: '#a86a08', sag: 5 });
    for (let i = 0; i < 7; i++) { const a = (i * 6.283) / 7 + 0.3, x = S(a) * 36, z = C(a) * 34; cone(r, H, [x, ty + 15, z], [x * 1.12, ty - 9, z * 1.12], 7, '#ffd43b', { line: '#a86a08' }); r.ball(H, [x * 1.13, ty - 11, z * 1.13], 4.6, RB[i], { gloss: 0.8 }); }
  }
  p.headAt = [H, [0, P[1] - 8, 0], 70 * n];
  spots(p, [['nose', H, [0, P[1] - 1, 64 * n], 10, 1], ['handL', H, [-80 * n - p.al * 12, -48 * n - p.al * 52, 24], 19], ['handR', H, [80 * n + p.ar * 12, -48 * n - p.ar * 52, 24], 19], ['foot', p.B, [-30, -8, 28], 19], ['foot', p.B, [30, -8, 28], 19], ['ear', H, [w, ty - th * 0.6, 0], 23], ['tail', H, [0, -16, 60 * n], 20, 1]]);
}

// ---- 말랑냥: 꼬리가 일곱 빛깔인 고양이 ----
function nyang(r, p, g) {
  const B = p.B, t = p.t, W = '#fff4e6', ln = '#b98d6d', PK = '#ffb3cf', br = S(t * 2) * 0.9;
  const H = child(B, rot(p.hy, p.hp, p.hr), [0, -84, 6]);
  // 꼬리: 일곱 색 구슬 마디. 자라면 풍성해지고 완전체는 세 갈래
  const tail = (sp, z0, sc) => { for (let i = 0; i < 9; i++) { const u = i / 8, a = u * 1.9, w = S(t * 2.6 - u * 2.4) * 11 * u + p.sway * 24 * u; r.ball(B, [sp * u * 1.15 + S(a) * 34 * sc * (sp < 0 ? -1 : 1) + w, -24 - u * 104 * sc, z0 - C(a) * 10 - u * 10], (9 + 7 * S(u * 2.7)) * sc * [0.85, 1, 1.05][g], RB[Math.min(6, Math.max(0, i - 1))], { line: '#8a63b8', gloss: i % 2 ? 0 : 0.4 }); } };
  if (g === 2) { tail(-52, -40, 1.02); tail(52, -40, 1.02); tail(6, -48, 1.22); } else tail(26, -36, [0.78, 1.02][g]);
  const body = r.ball(B, [0, -46, -2], [35 + br * 0.5, 42, 34], W, { line: ln }); r.ball(B, [0, -48, 16], [23, 28 + br, 20], '#ffffff', { line: '#e4c9ad' });
  if (p.dirty) r.decal(body, 1.1, 0, smudge);
  for (const s of [-1, 1]) {
    r.ball(B, [s * 30, -22, 0], [17, 21, 25], W, { line: ln }); r.ball(B, [s * 33, -8, 21], [12, 8.5, 16], '#ffffff', { line: ln });
    const l = s < 0 ? p.al : p.ar, f = [s * (15 + l * 32), -9 - l * 62 - (p.step * s > 0 ? Math.abs(p.step) * 14 : 0), 33 + l * 14];
    r.limb(B, [s * 16, -52, 20], f, 10.5, 10, W, { line: ln, bias: 8 }); const paw = r.ball(B, f, [13, 11, 14], '#ffffff', { line: ln, bias: 12 });
    if (l > 0.35) r.decal(paw, 0, 0.1, (c) => { c.fillStyle = '#ff8fb1'; c.beginPath(); c.ellipse(0, 2, 5, 4, 0, 0, 7); c.fill(); [[-5, -4], [0, -6], [5, -4]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); }); });
  }
  const head = r.ball(H, [0, -122, 8], [52, 43, 42], W, { line: ln, bias: 6 });
  for (const s of [-1, 1]) {
    const e = p.ear * 6; r.limb(H, [s * 31, -148, 4], [s * (43 + e), -181 + e, 0], 17, 4, W, { line: ln, bias: 2 }); r.limb(H, [s * 32, -149, 14], [s * (41 + e), -173 + e, 9], 10, 2.4, PK, { line: '#d98aa8', bias: 6 });
    r.decal(head, s * 58 * D, -14 * D, (c) => { c.strokeStyle = '#b98d6d'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (const k of [-1, 0, 1]) { c.moveTo(-6 * s, k * 5); c.lineTo(16 * s, k * 9); } c.stroke(); });
  }
  // 이마의 무지개 줄무늬
  [-1, 0, 1].forEach((k) => r.decal(head, k * 11 * D, (g ? 47 : 44) * D, (c) => { c.strokeStyle = RB[[0, 2, 4][k + 1]]; c.lineCap = 'round'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, k ? 4 : 9); c.stroke(); }));
  const muz = r.ball(H, [0, -109, 43], [18, 11.5, 11], '#ffffff', { line: '#e4c9ad', bias: 12 });
  r.decal(muz, 0, 36 * D, (c) => { c.fillStyle = '#ff7ea6'; c.beginPath(); c.moveTo(-5.5, -3); c.quadraticCurveTo(0, -5, 5.5, -3); c.quadraticCurveTo(3, 3.4, 0, 4); c.quadraticCurveTo(-3, 3.4, -5.5, -3); c.fill(); });
  face(r, head, p, { lon: 25, lat: 0, cheek: '#ff9bbd', mPart: muz, mLat: -22, ms: 0.8, eye: { w: 11, h: 14, col: '#2fae8f', lid: W } });
  if (g >= 1) { r.ring(B, -80, 29, 28, 8, ['#ff7eb0', '#e8447f'], { z: 26, line: '#a02860' }); r.ball(B, [0, -71, 34], g === 2 ? 10 : 8.5, '#ffd43b', { gloss: 0.8, bias: 8, line: '#a86a08' }); }
  if (g === 2) for (const s of [-1, 1]) r.plate(H, [[s * 25, -166, 14], [s * 44, -186, 8], [s * 49, -166, 8], [s * 44, -150, 10]].map(([x, y, z]) => [x - s * 30, y - 4, z + 10]), s < 0 ? '#ff7eb0' : '#ff9ac4', { curve: 1, line: '#a02860', bias: 12 });
  p.headAt = [H, [0, -122, 8], 54];
  const tw = S(t * 2.6 - 1.4) * 6 + p.sway * 14;
  spots(p, [['nose', H, [0, -115, 56], 12, 1], ['handL', B, [-15 - p.al * 32, -9 - p.al * 62, 34], 17], ['handR', B, [15 + p.ar * 32, -9 - p.ar * 62, 34], 17], ['foot', B, [-34, -9, 22], 14], ['foot', B, [34, -9, 22], 14], ['ear', H, [-38, -168, 3], 19], ['ear', H, [38, -168, 3], 19], ['tail', B, [48 + tw, -76, -46], 24], ['tail', B, [58 + tw, -112, -48], 24]]);
}

// ---- 도토룡: 등 뿔이 무지개색이고 도토리 모자를 쓴 아기 공룡 ----
function dino(r, p, g) {
  const B = p.B, t = p.t, G = '#6fd08c', ln = '#2f7d53', BL = '#fff3c9', br = S(t * 2);
  const H = child(B, rot(p.hy, p.hp, p.hr), [0, -88, 4]), q = [0.75, 1, 1.18][g];
  const w = S(t * 2.4) * 7 + p.sway * 22;
  // 꼬리와 등 뿔
  const T = [[0, -34, -26], [w * 0.4, -24, -56 * q], [w, -20, -84 * q], [w * 1.7, -26, -108 * q]];
  r.limb(B, T[0], T[1], 27, 18, G, { line: ln }); r.limb(B, T[1], T[2], 18, 10, G, { line: ln }); r.limb(B, T[2], T[3], 10, 3, G, { line: ln });
  const body = r.ball(B, [0, -52, -4], [40 + br * 0.6, 46, 38], G, { line: ln }); const bel = r.ball(B, [0, -50, 14], [29, 36 + br, 26], BL, { line: '#d9b978' });
  for (const k of [-1, 0, 1]) r.decal(bel, 0, (k * 24 - 4) * D, (c) => { c.strokeStyle = '#ecd08f'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, 4, 14, 0); c.stroke(); });
  if (p.dirty) r.decal(bel, -0.5, -0.3, smudge);
  const sl = [13, 21, 32][g];
  [[-86, -27], [-66, -39], [-44, -41]].forEach(([y, z], i) => cone(r, B, [0, y, z], [0, y - sl * 0.45, z - sl], 9 + g * 1.5, RB[i + 3], { bias: -4 }));
  cone(r, B, [w * 0.6, -36, -62 * q], [w * 0.7, -44 - sl * 0.6, -70 * q], 7 + g, RB[6], {});
  feet(r, p, 27, 15, [18, 11, 24], G, ln);
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) r.ball(B, [s * 27 + k * 9, -5 - (p.step * s > 0 ? Math.abs(p.step) * 13 : 0), 36], [4.2, 4, 4], '#ffffff', { line: '#b6a98a' });
  for (const s of [-1, 1]) { const l = s < 0 ? p.al : p.ar; r.limb(B, [s * 32, -70, 12], [s * (45 + l * 13), -54 - l * 52, 30], 10, 9, G, { line: ln, bias: 8 }); r.ball(B, [s * (46 + l * 13), -53 - l * 53, 31], 10, G, { line: ln, bias: 10 }); }
  const head = r.ball(H, [0, -126, 8], [49, 43, 42], G, { line: ln, bias: 6 });
  const muz = r.ball(H, [0, -110, 36], [33, 21, 24], light(G, 0.3), { line: ln, bias: 12 });
  for (const s of [-1, 1]) r.decal(muz, s * 17 * D, 36 * D, (c) => { c.fillStyle = ln; c.beginPath(); c.ellipse(0, 0, 2.6, 2, 0, 0, 7); c.fill(); });
  for (const [lo, la, z] of [[62, 24, 5], [72, 8, 3.6], [-64, 22, 4.4], [-74, 6, 3.4]]) r.decal(head, lo * D, la * D, (c) => { c.fillStyle = '#45b06e'; c.beginPath(); c.arc(0, 0, z, 0, 7); c.fill(); });
  face(r, head, p, { lon: 25, lat: 6, cheek: '#ff9b8a', mPart: muz, mLat: -10, ms: 1.05, fang: 1, eye: { w: 10, h: 13, col: '#ff9a2e', lid: G } });
  // 머리 뒤 뿔
  [[-148, -30], [-124, -36]].forEach(([y, z], i) => cone(r, H, [0, y, z], [0, y - sl * 0.6, z - sl], 9 + g * 1.5, RB[i + 1], { bias: -4 }));
  // 도토리 모자
  const cap = r.ball(H, [0, -166, -1], [37, 17, 33], '#a86a3c', { line: '#5f3719', bias: 14 }), tilt = p.ear * 5;
  for (let i = 0; i < 9; i++) r.decal(cap, (i * 40 - 160) * D, (i % 2 ? 26 : 48) * D, (c) => { c.strokeStyle = '#7d4a24'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-6, -3); c.lineTo(0, 4); c.lineTo(6, -3); c.stroke(); });
  r.limb(H, [0, -180, 0], [6 + tilt, -197 - tilt, -2], 5, 4, '#7d4a24', { line: '#4a2a12', bias: 14 });
  if (g >= 1) r.ball(H, [15 + tilt, -197, 0], [12, 5, 7], '#5cc26e', { line: ln, bias: 15 });
  if (g === 2) { for (const s of [-1, 1]) cone(r, H, [s * 37, -146, 14], [s * 59, -172, 20], 8.5, '#fff3bf', { line: '#b9770e', bias: 14 }); r.decal(bel, 0, 34 * D, goldStar(12)); }
  p.headAt = [H, [0, -128, 8], 50];
  spots(p, [['nose', H, [0, -121, 58], 14, 1], ['handL', B, [-46 - p.al * 13, -53 - p.al * 53, 31], 17], ['handR', B, [46 + p.ar * 13, -53 - p.ar * 53, 31], 17], ['foot', B, [-27, -8, 24], 17], ['foot', B, [27, -8, 24], 17], ['ear', H, [2, -182, 2], 25], ['tail', B, [w * 0.7, -26, -70 * q], 24], ['tail', B, [w * 1.4, -26, -98 * q], 20]]);
}

// ---- 프리즘: 가슴 보석에서 빛이 나오는 로봇 ----
function prism(r, p, g) {
  const B = p.B, t = p.t, M = '#dfe6f7', ln = '#5d6b95', BL = '#7f9bff', c = r.c;
  const H = child(B, rot(p.hy, p.hp, p.hr), [0, -92, 0]), pw = 0.5 + 0.5 * S(t * 3) + p.power;
  const body = r.ball(B, [0, -54, 0], [39, 36, 31], M, { line: ln });
  r.ring(B, -31, 33, 27, 9, RB, { z: 27, line: ln, sag: 5 });
  if (p.dirty) r.decal(body, 1.05, -0.2, smudge);
  // 다리와 신발
  for (const s of [-1, 1]) { const u = p.step * s > 0 ? Math.abs(p.step) * 13 : 0; r.limb(B, [s * 19, -30, 0], [s * 21, -14 - u, 4], 9, 8, BL, { line: '#3b4a94' }); r.ball(B, [s * 22, -9 - u, 10], [17, 10.5, 21], M, { line: ln }); }
  // 팔: 마디가 보이는 관절
  for (const s of [-1, 1]) { const l = s < 0 ? p.al : p.ar, e = [s * (54 + l * 6), -56 - l * 22, 8], hd = [s * (56 + l * 14), -36 - l * 74, 20]; r.ball(B, [s * 41, -70, 2], 11, BL, { line: '#3b4a94' }); r.limb(B, [s * 43, -69, 2], e, 7.5, 7, M, { line: ln }); r.limb(B, e, hd, 7, 7, M, { line: ln, bias: 3 }); r.ball(B, hd, 12.5, BL, { line: '#3b4a94', bias: 10, gloss: 0.5 }); }
  // 등 로켓
  for (const s of g ? [-1, 1] : [0]) { r.limb(B, [s * 15, -76, -30], [s * 15, -42, -34], 11, 9, '#ff7e8b', { line: '#a03350' }); r.limb(B, [s * 15, -40, -34], [s * 15, -27 - S(t * 22 + s) * 5 + (p.y || 0) * 0.12, -36], 7.5, 1.5, '#ffd43b', { line: '#e8730c' }); }
  // 가슴 보석
  const gs = [11, 14, 17][g], gem = r.add(38, () => {}); Object.assign(gem, { f: B, p: [0, -58, 0], r: [39, 36, 33] });
  r.decal(gem, 0, 4 * D, (k) => {
    k.globalAlpha *= 0.75; for (let i = 0; i < 7; i++) { const a = -1.57 + (i - 3) * 0.36 + S(t * 1.4) * 0.12, L = gs * (1.5 + pw * (g + 0.6) * 0.5); k.fillStyle = RB[i]; k.beginPath(); k.moveTo(0, 0); k.lineTo(C(a - 0.12) * L, S(a - 0.12) * L); k.lineTo(C(a + 0.12) * L, S(a + 0.12) * L); k.fill(); } k.globalAlpha /= 0.75;
    k.beginPath(); for (let i = 0; i < 6; i++) k.lineTo(C(i * 1.047 + 0.52) * gs, S(i * 1.047 + 0.52) * gs); k.closePath(); k.lineJoin = 'round'; k.strokeStyle = '#2c3a80'; k.lineWidth = 3; k.stroke(); k.save(); k.clip();
    for (let i = 0; i < 6; i++) { k.fillStyle = light(RB[(i + ((t * 2) | 0)) % 7], 0.25); k.beginPath(); k.moveTo(0, 0); k.lineTo(C(i * 1.047 + 0.52) * gs * 1.2, S(i * 1.047 + 0.52) * gs * 1.2); k.lineTo(C(i * 1.047 + 1.57) * gs * 1.2, S(i * 1.047 + 1.57) * gs * 1.2); k.fill(); } k.fillStyle = '#ffffffcc'; k.beginPath(); k.arc(-gs * 0.25, -gs * 0.3, gs * 0.28, 0, 7); k.fill(); k.restore();
  });
  // 머리와 화면
  r.ball(H, [0, -128, 0], [54, 43, 41], M, { line: ln, bias: 4 });
  const scr = r.ball(H, [0, -127, 12], [43, 31, 34], '#e9fbff', { line: '#3b4a94', bias: 10 });
  for (const s of [-1, 1]) { r.ball(H, [s * 54, -128, 0], [8, 15, 15], BL, { line: '#3b4a94', bias: 4 }); if (g === 2) r.plate(H, [[s * 58, -138, -4], [s * 82, -168, -14], [s * 88, -140, -14], [s * 78, -118, -8], [s * 58, -118, -4]], '#a9c4ff', { line: '#3b4a94', curve: 1, to: '#ffd6f0' }); }
  face(r, scr, p, { lon: 26, lat: 3, mLat: -22, cheek: '#ff9bd0', ms: 1, eye: { w: 10, h: 13, col: '#2f7df0', lid: '#e9fbff' } });
  // 안테나
  for (const s of g === 0 ? [0] : [-1, 1]) { const x = s * 22 + p.ear * 5 + S(t * 3 + s) * 1.6; r.limb(H, [s * 18, -166, 0], [x * 1.2, -186, 0], 3.4, 2.8, '#9aa8d0', { line: ln, bias: 4 }); r.ball(H, [x * 1.2, -191, 0], 7.5, pw > 0.6 ? '#ffd43b' : '#ff7e8b', { gloss: 0.9, bias: 5 }); }
  if (g === 2) { const e = r.ell(H, [0, -206, 0], [34, 7, 34]); r.add(e.z - 60, () => { c.lineWidth = 5; c.strokeStyle = RB[((t * 3) | 0) % 7]; c.globalAlpha = 0.85; r.oval(e); c.stroke(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = 1; }); }
  p.headAt = [H, [0, -128, 0], 53];
  spots(p, [['nose', H, [0, -125, 46], 10, 1], ['handL', B, [-56 - p.al * 14, -36 - p.al * 74, 20], 18], ['handR', B, [56 + p.ar * 14, -36 - p.ar * 74, 20], 18], ['foot', B, [-22, -9, 12], 17], ['foot', B, [22, -9, 12], 17], ['ear', H, [g ? -26 : 0, -186, 0], 21], ['ear', H, [g ? 26 : 0, -186, 0], 21], ['tail', B, [0, -52, -38], 24]]);
}

// ---- 가온: 무지개 비늘을 가진 꼬마 용 ----
function gaon(r, p, g) {
  const B = p.B, t = p.t, R = '#ff8a5c', ln = '#a8431f', BL = '#ffeccb', br = S(t * 2), q = [0.72, 1, 1.2][g];
  const H = child(B, rot(p.hy, p.hp, p.hr), [0, -90, 6]);
  // 날개
  const fl = S(t * 3) * 0.14 + p.flap * 0.8, L = [38, 66, 100][g];
  for (const s of [-1, 1]) {
    const o = [s * 20, -78, -24], v = (a, d, z = 0) => [o[0] + s * C(a - fl) * d, o[1] - S(a - fl) * d, o[2] - 8 - z];
    r.plate(B, [o, v(1.0, L * 0.7), v(0.92, L), v(0.62, L * 0.72, 4), v(0.42, L * 1.02, 4), v(0.1, L * 0.7, 8), v(-0.16, L * 0.9, 8), v(-0.5, L * 0.42, 8)], '#ffc64d', { line: ln, to: '#ff7eb0', bias: -6 });
    r.limb(B, o, v(0.92, L), 6, 2, R, { line: ln, bias: -4 }); if (g) r.limb(B, o, v(0.42, L * 0.98, 4), 4, 1.5, R, { line: ln, bias: -4 });
  }
  const w = S(t * 2.6) * 9 + p.sway * 24, T = [[0, -28, -26], [w * 0.4 + 14, -18, -54 * q], [w + 34 * q, -26, -76 * q], [w * 1.4 + 48 * q, -58 * q, -84 * q]];
  r.limb(B, T[0], T[1], 21, 14, R, { line: ln }); r.limb(B, T[1], T[2], 14, 9, R, { line: ln }); r.limb(B, T[2], T[3], 9, 5, R, { line: ln });
  r.plate(B, [[0, 6], [-13, -6], [-9, -20], [0, -32], [9, -20], [13, -6]].map(([x, y]) => [T[3][0] + x * q, T[3][1] + y * q, T[3][2]]), '#ff5a8f', { curve: 1, line: '#a02860', to: '#ffd43b' });
  const body = r.ball(B, [0, -51, -3], [37 + br * 0.5, 45, 35], R, { line: ln });
  // 옆구리 무지개 비늘
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) r.decal(body, s * (62 + (i % 3) * 22) * D, (30 - ((i / 3) | 0) * 24 - (i % 2) * 8) * D, (c) => { c.fillStyle = RB[i]; c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 6.4, 0, Math.PI); c.lineTo(-6.4, -3); c.lineTo(6.4, -3); c.closePath(); c.fill(); c.stroke(); });
  const bel = r.ball(B, [0, -48, 14], [25, 35 + br, 23], BL, { line: '#dcae72' });
  for (const k of [-1, 0, 1]) r.decal(bel, 0, (k * 25) * D, (c) => { c.strokeStyle = '#efc98f'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(0, 4, 13, 0); c.stroke(); });
  if (p.dirty) r.decal(bel, 0.4, -0.3, smudge);
  feet(r, p, 25, 14, [16, 10.5, 22], R, ln);
  for (const s of [-1, 1]) { const l = s < 0 ? p.al : p.ar; r.limb(B, [s * 29, -68, 12], [s * (42 + l * 15), -52 - l * 56, 30], 9.5, 8.5, R, { line: ln, bias: 8 }); r.ball(B, [s * (43 + l * 15), -51 - l * 57, 31], 10, R, { line: ln, bias: 10 }); }
  const head = r.ball(H, [0, -128, 8], [48, 42, 41], R, { line: ln, bias: 6 });
  const muz = r.ball(H, [0, -113, 40], [27, 17, 21], light(R, 0.35), { line: ln, bias: 12 });
  for (const s of [-1, 1]) {
    r.decal(muz, s * 21 * D, 34 * D, (c) => { c.fillStyle = ln; c.beginPath(); c.ellipse(0, 0, 3, 2.2, s * 0.4, 0, 7); c.fill(); });
    const hl = [15, 27, 40][g], e = p.ear * 4; r.limb(H, [s * 21, -160, 2], [s * (27 + hl * 0.35), -165 - hl, -8 - hl * 0.3], 8.5, 1.8, '#ffe08a', { line: '#b9770e', bias: 6 });
    // 귀 지느러미
    r.plate(H, [[s * 43, -140, 2], [s * (66 + e), -158 + e, -6], [s * (64 + e), -142 + e, -6], [s * (70 + e), -130 + e, -6], [s * 45, -122, 2]], '#ff7eb0', { line: '#a02860', to: '#ffd43b' });
  }
  for (let i = 0; i < 3; i++) r.decal(head, (i - 1) * 13 * D, (46 + (i === 1 ? 9 : 0)) * D, (c) => { c.fillStyle = RB[2 + i * 2 - (i === 2 ? 1 : 0)]; c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 6.6, 0, 7); c.fill(); c.stroke(); });
  face(r, head, p, { lon: 25, lat: 3, cheek: '#ff7a9a', mPart: muz, mLat: -12, ms: 0.95, fang: 1, eye: { w: 10, h: 13.5, col: '#2aa79b', lid: R, cool: 0 } });
  // 머리 뒤 갈기
  for (let i = 0; i < 4; i++) { const y = -166 + i * 19, z = -14 - i * 10, l = [10, 16, 24][g]; cone(r, i < 3 ? H : B, [0, y, z], [0, y - l * 0.5, z - l], 8, RB[(i * 2) % 7], { bias: -3 }); }
  if (g === 2) { r.ball(B, [0, -76, 33], 9.5, '#8ff0ff', { gloss: 1, bias: 8, line: '#1a6f9c' }); r.ring(B, -86, 28, 28, 8, ['#ffd43b', '#fab005'], { z: 26, line: '#a86a08' }); }
  p.headAt = [H, [0, -128, 8], 50];
  spots(p, [['nose', H, [0, -122, 60], 14, 1], ['handL', B, [-43 - p.al * 15, -51 - p.al * 57, 31], 17], ['handR', B, [43 + p.ar * 15, -51 - p.ar * 57, 31], 17], ['foot', B, [-25, -8, 20], 16], ['foot', B, [25, -8, 20], 16], ['ear', H, [-30, -176, -4], 20], ['ear', H, [30, -176, -4], 20], ['tail', B, T[2], 21], ['tail', B, [T[3][0], T[3][1] - 10 * q, T[3][2]], 23]]);
}

// ---- 나래: 날개가 무지개 유리 같은 나비 요정 ----
function narae(r, p, g) {
  const B = p.B, t = p.t, SK = '#ffe6d3', sl = '#d99a7c', HR = '#ff9ac9', hl = '#b34f86', DR = '#b79bff', dl = '#6a4bb5', c = r.c;
  const H = child(B, rot(p.hy, p.hp, p.hr), [0, -86, 0]), q = [0.7, 1, 1.32][g];
  // 유리 날개: 색 조각과 흰 테두리
  const fl = S(t * 5) * 0.2 + p.flap * 0.8;
  const wing = (s, up) => {
    const k = C(fl + 0.25), o = [s * 9, -66, -20], at = (x, y) => [o[0] + s * x * q * k, o[1] + y * q, o[2] - 6 - x * q * 0.35 * S(fl + 0.25)];
    const O = up ? [[0, 0], [16, -34], [46, -66], [78, -62], [80, -32], [58, -8], [24, 4]] : [[0, 4], [30, 6], [56, 16], [60, 40], [40, 56], [18, 40], [6, 20]];
    const V = O.map(([x, y]) => pt(B, at(x, y))), P = V.map(proj), z = V.reduce((a, v) => a + v[2], 0) / V.length, m = pt(B, at(up ? 40 : 34, up ? -30 : 28)), M = proj(m);
    r.add(z - 4, () => {
      const path = () => { const n = P.length, mid = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2]; c.beginPath(); c.moveTo(...mid(0)); for (let i = 1; i <= n; i++) c.quadraticCurveTo(P[i % n][0], P[i % n][1], ...mid(i)); c.closePath(); };
      path(); c.lineJoin = 'round'; c.strokeStyle = '#7a55b8'; c.lineWidth = 6; c.stroke(); c.save(); c.clip(); const n = P.length;
      for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; c.fillStyle = light(RB[(i + (up ? 0 : 3)) % 7], 0.3 + 0.12 * S(t * 2 + i)); c.beginPath(); c.moveTo(M[0], M[1]); c.lineTo(M[0] + (a[0] - M[0]) * 1.5, M[1] + (a[1] - M[1]) * 1.5); c.lineTo(M[0] + (b[0] - M[0]) * 1.5, M[1] + (b[1] - M[1]) * 1.5); c.fill(); }
      c.strokeStyle = '#ffffffdd'; c.lineWidth = 2.6; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(M[0], M[1]); c.lineTo(M[0] + (P[i][0] - M[0]) * 1.4, M[1] + (P[i][1] - M[1]) * 1.4); c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(M[0], M[1], 6 * q, 0, 7); c.fill(); c.restore(); path(); c.strokeStyle = '#ffffffcc'; c.lineWidth = 2; c.stroke();
    });
  };
  for (const s of [-1, 1]) { wing(s, true); wing(s, false); }
  // 몸과 꽃잎 치마
  for (const s of [-1, 1]) { const u = p.step * s > 0 ? Math.abs(p.step) * 12 : 0; r.limb(B, [s * 11, -30, 0], [s * 12, -10 - u, 3], 7.5, 6.5, SK, { line: sl }); r.ball(B, [s * 12.5, -7 - u, 7], [10.5, 8, 14], '#ff7eb0', { line: '#a02860' }); }
  const body = r.ball(B, [0, -60, 0], [23, 26, 20], DR, { line: dl });
  for (let i = 0; i < 9; i++) { const a = (i * 6.283) / 9 + 0.2, x = S(a), z = C(a), sw = S(t * 2 + i) * 2 + p.sway * 5; r.limb(B, [x * 13, -50, z * 11], [x * (32 + g * 3) + sw, -30, z * (29 + g * 3)], 9, 10, light(RB[i % 7], 0.35), { line: dl, bias: z * 4 }); }
  for (const s of [-1, 1]) { const l = s < 0 ? p.al : p.ar; r.limb(B, [s * 20, -72, 3], [s * (37 + l * 13), -52 - l * 54, 16], 7, 6.5, SK, { line: sl, bias: 8 }); r.ball(B, [s * (38 + l * 13), -51 - l * 55, 17], 8.5, SK, { line: sl, bias: 10 }); }
  if (p.dirty) r.decal(body, 0.3, 0, smudge);
  if (g) r.ball(B, [0, -78, 17], 6.5, '#ffd43b', { gloss: 0.9, bias: 10, line: '#b9770e' });
  // 머리카락과 얼굴
  r.ball(H, [0, -130, -8], [53, 48, 44], HR, { line: hl, bias: -8 });
  for (const s of [-1, 1]) { const sw = S(t * 2 + s) * 2 + p.sway * 7; r.limb(H, [s * 40, -124, -4], [s * (47 + g * 4) + sw, -86 + g * -2 + (g === 2 ? 14 : 0), -6], 17, 8, HR, { line: hl, bias: 2 }); }
  const head = r.ball(H, [0, -124, 6], [45, 40, 39], SK, { line: sl, bias: 4 });
  // 앞머리
  for (const [x, y, x2, y2, w] of [[0, -160, -30, -138, 15], [4, -161, 31, -140, 14], [-3, -162, -8, -147, 13]]) r.limb(H, [x, y, 26], [x2, y2, 34], w, 5, HR, { line: hl, bias: 12 });
  face(r, head, p, { lon: 23, lat: -5, mLat: -25, cheek: '#ff8fb1', ms: 0.85, eye: { w: 10, h: 14, col: '#8b52e0', lash: 1, lid: SK } });
  for (const s of [-1, 1]) { const e = p.ear * 7 + S(t * 2.4 + s) * 2; r.ribbon(H, [[s * 10, -172, 6], [s * 15, -190, 8], [s * (28 + e), -203 + p.ear * 5, 6]], () => 2.2, ['#8a4fa8'], { line: '#6a3b88', bias: 6 }); r.ball(H, [s * (30 + e), -204 + p.ear * 5, 6], g === 2 ? 7.5 : 6, s < 0 ? '#ffd43b' : '#7fe0ff', { gloss: 0.9, bias: 8 }); }
  if (g >= 1) for (let i = 0; i < (g === 2 ? 7 : 3); i++) { const n = g === 2 ? 7 : 3, a = (i - (n - 1) / 2) * (g === 2 ? 0.36 : 0.42); r.ball(H, [S(a) * 47, -167 + (1 - C(a)) * 32, 24 * C(a)], g === 2 ? 7.5 : 7, light(RB[(i * (g === 2 ? 1 : 2)) % 7], 0.15), { bias: 22, gloss: 0.6 }); }
  p.headAt = [H, [0, -126, 4], 50];
  spots(p, [['nose', H, [0, -117, 45], 10, 1], ['handL', B, [-38 - p.al * 13, -51 - p.al * 55, 17], 16], ['handR', B, [38 + p.ar * 13, -51 - p.ar * 55, 17], 16], ['foot', B, [-12, -7, 9], 14], ['foot', B, [12, -7, 9], 14], ['ear', H, [-26, -198, 6], 19], ['ear', H, [26, -198, 6], 19], ['tail', B, [-52 * q, -96 * q, -28], 27 * q], ['tail', B, [52 * q, -96 * q, -28], 27 * q]]);
}

// ---- 노을이: 꼬리깃이 길게 펼쳐지는 무지개 새 ----
function noeul(r, p, g) {
  const B = p.B, t = p.t, O = '#ffb26b', ln = '#b5622a', BL = '#fff1d6', br = S(t * 2);
  const H = child(B, rot(p.hy * 0.7, p.hp * 0.8, p.hr * 0.8), [0, -80, 0]);
  // 부채처럼 펼쳐지는 꼬리깃
  const N = [5, 7, 9][g], L = [64, 90, 122][g], op = [0.24, 0.27, 0.26][g] * (1 + 0.12 * S(t * 1.6) + p.flap * 0.18 + Math.abs(p.sway) * 0.12);
  for (let i = 0; i < N; i++) {
    const a = (i - (N - 1) / 2) * op + p.sway * 0.12, k = L * (1 - 0.05 * Math.abs(i - (N - 1) / 2)), w = 9 + g * 3, o = [0, -34, -28], P = (u, v) => [o[0] + S(a) * u + C(a) * v, o[1] - C(a) * u + S(a) * v, o[2] - 12 - u * 0.16 - Math.abs(i - (N - 1) / 2) * 1.5];
    r.plate(B, [P(0, -4), P(k * 0.6, -w * 0.8), P(k * 0.9, -w), P(k * 1.06, 0), P(k * 0.9, w), P(k * 0.6, w * 0.8), P(0, 4)], RB[i % 7], { curve: 1, to: light(RB[i % 7], 0.45), bias: -10 - Math.abs(i - (N - 1) / 2) });
    if (g) r.ball(B, P(k * 0.86, 0), [6 + g, 7 + g, 1.5], '#fff8d6', { line: dark(RB[i % 7], 0.2), bias: -6 });
  }
  const body = r.ball(B, [0, -54, 0], [42 + br * 0.5, 45, 39], O, { line: ln }); const bel = r.ball(B, [0, -48, 12], [31, 35 + br, 29], BL, { line: '#dcae72' });
  for (const [lo, la] of [[-20, 6], [0, 14], [20, 6], [-10, -12], [10, -12]]) r.decal(bel, lo * D, la * D, (c) => { c.strokeStyle = '#f3bf8d'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(0, -3, 5, 0.4, 2.74); c.stroke(); });
  if (p.dirty) r.decal(bel, -0.3, -0.5, smudge);
  // 발
  for (const s of [-1, 1]) { const u = p.step * s > 0 ? Math.abs(p.step) * 13 : 0; r.limb(B, [s * 15, -14, 6], [s * 16, -5 - u, 9], 4.5, 4, '#ff8c2e', { line: '#a8500e' }); for (const k of [-1, 0, 1]) r.limb(B, [s * 16, -4 - u, 9], [s * 16 + k * 9, -3 - u, 23 - Math.abs(k) * 3], 4, 3.4, '#ff8c2e', { line: '#a8500e' }); }
  // 날개: 깃털 세 장
  for (const s of [-1, 1]) {
    const l = Math.min(1.2, (s < 0 ? p.al : p.ar) + Math.max(0, p.flap) * 0.6), a0 = -1.05 + l * 1.75, o = [s * 36, -70, 2];
    for (let i = 2; i >= 0; i--) { const a = a0 - i * 0.3, k = (46 + g * 7) * (1 - i * 0.13), P = (u, v) => [o[0] + s * (C(a) * u - S(a) * v), o[1] - S(a) * u - C(a) * v, o[2] + 6 - i * 4 - u * 0.12]; r.plate(B, [P(-4, -8), P(k * 0.5, -11), P(k * 0.95, -8), P(k * 1.05, 0), P(k * 0.9, 9), P(k * 0.4, 11), P(-4, 8)], ['#ff8f6b', '#ff7eb0', '#b98bff'][i], { curve: 1, line: ln, to: ['#ffd08a', '#ffc0d8', '#e0c9ff'][i], bias: 8 - i * 2 }); }
  }
  const head = r.ball(H, [0, -120, 5], [44, 40, 39], O, { line: ln, bias: 6 });
  for (const s of [-1, 1]) r.decal(head, s * 25 * D, -4 * D, (c) => { c.fillStyle = BL; c.beginPath(); c.ellipse(0, 0, 17, 19, 0, 0, 7); c.fill(); });
  // 머리 깃
  const n = [3, 4, 5][g], hl = [17, 26, 36][g];
  for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.42 + S(t * 2.2 + i) * 0.05 + p.ear * 0.2, x = S(a), y = C(a); r.limb(H, [x * 7, -157, 2], [x * hl * 1.15, -160 - y * hl, -4], 4.5, 2.4, RB[(i * 2) % 7], { bias: 4 }); r.ball(H, [x * hl * 1.2, -162 - y * hl, -4], 5.5 + g, RB[(i * 2) % 7], { bias: 6, gloss: 0.5 }); }
  // 부리: 입은 부리 아래쪽에 그린다
  const mo = p.mouth, bk = '#ffcf3d', bl = '#b9770e'; const low = r.ball(H, [0, -103 + mo * 6, 41], [12, 6 + mo * 3, 12], '#ff9f2e', { line: bl, bias: 10 }); r.ball(H, [0, -110 - mo * 2, 43], [14.5, 9, 17], bk, { line: bl, bias: 14, gloss: 0.5 });
  face(r, head, { ...p, mouth: 0 }, { lon: 25, lat: 2, cheek: '#ff7a8a', mPart: { f: H, p: [0, 0, 0], r: [1, 1, 1], kids: [] }, mLat: 0, eye: { w: 9.5, h: 13, col: '#a0522d', lash: g === 2 ? 1 : 0, lid: BL } });
  p.mouthAt = proj(pt(H, [0, -104, 52])); low.kids.length = 0;
  if (g === 2) { r.ring(B, -84, 31, 30, 8, ['#ffe066', '#fab005'], { z: 28, line: '#a86a08' }); r.decal({ f: B, p: [0, -74, 12], r: [31, 30, 32], kids: r.add(50, () => {}).kids }, 0, 0.05, goldStar(11)); }
  p.headAt = [H, [0, -120, 5], 47];
  spots(p, [['nose', H, [0, -109, 58], 15, 1], ['handL', B, [-60 - p.al * 8, -56 - p.al * 54, 4], 20], ['handR', B, [60 + p.ar * 8, -56 - p.ar * 54, 4], 20], ['foot', B, [-16, -5, 16], 15], ['foot', B, [16, -5, 16], 15], ['ear', H, [0, -160 - hl * 0.8, -2], 23], ['tail', B, [-S(op * N * 0.4) * L * 0.8, -34 - C(op * N * 0.4) * L * 0.8, -50], 25], ['tail', B, [S(op * N * 0.4) * L * 0.8, -34 - C(op * N * 0.4) * L * 0.8, -50], 25]]);
}

// ---- 무무: 다리가 일곱 빛깔로 꼬물거리는 아기 문어 ----
function mumu(r, p, g) {
  const B = p.B, t = p.t, c = r.c, ln = '#9a4f9e', n = [0.9, 1, 1.05][g], jig = S(t * 2.6) * 1.6 + p.sway * 2;
  // 기분이 좋으면 몸 색이 무지개로 바뀐다
  const hot = p.eye === 'happy' || p.eye === 'spark', q = ((t * 1.6) % 7 + 7) % 7, i0 = q | 0, W = hot ? mix(light(RB[i0], 0.42), light(RB[(i0 + 1) % 7], 0.42), q - i0) : '#ffa9d6';
  const H = child(B, rot(p.hy * 0.7, p.hp * 0.7, p.hr * 0.8), [0, -50, 0]), R = [(66 + jig * 0.5) * n, (57 - jig * 0.5) * n, (60 + jig * 0.5) * n], P = [0, -98, 0];
  // 다리 8개. 앞 바깥쪽 두 개는 손으로도 쓴다. p.leg = 세고 있는 다리 수
  const tip = [], ang = [-20, 20, -58, 58, -100, 100, -146, 146], cols = [...RB, '#ff8fd0'];
  ang.forEach((A, i) => {
    const a = A * D, s = Math.sign(A), arm = i === 2 ? p.al : i === 3 ? p.ar : 0, l = p.leg ? (i < p.leg ? (i === p.leg - 1 ? 0.95 : 0.5) : 0) : arm, st = p.step * s > 0 && i % 2 ? Math.abs(p.step) * 10 : 0, far = Math.abs(A) > 90 ? 1.12 : 1, out = s * (48 + (i >> 1) * 7);
    const at = (u) => { const w = S(t * 2.7 + i * 1.7 - u * 3) * 5 * u, d = (30 + 54 * u) * far * n, k = l * Math.min(1, u * 1.6), x = S(a) * d, z = C(a) * d * 0.92; return [x + (out + s * 34 * u - x) * k + w, -50 + 40 * S(Math.min(1, u * 1.35) * 1.57) - (u > 0.72 ? ((u - 0.72) / 0.28) ** 1.4 * 17 : 0) - l * 88 * u ** 1.4 - st * u, z + (14 - z) * k]; };
    const pts = Array.from({ length: 15 }, (_, k) => { const u = k / 14, v = pt(B, at(u)), o = proj(v); return [o[0], o[1], (17 - 10 * u + (u > 0.85 ? 1.5 : 0)) * n * o[2], v[2]]; }), col = cols[i], f = (j, e) => { c.beginPath(); c.moveTo(pts[j][0], pts[j][1]); c.lineTo(pts[j + 1][0], pts[j + 1][1]); c.lineWidth = Math.max(1, pts[j][2] * 2 + e); c.stroke(); };
    tip[i] = at(0.95);
    r.add(pts.reduce((m, o) => m + o[3], 0) / 15 - 4, () => {
      c.lineCap = c.lineJoin = 'round'; c.strokeStyle = dark(col, 0.42); for (let j = 0; j < 14; j++) f(j, 2.6); c.strokeStyle = light(col, 0.12); for (let j = 0; j < 14; j++) f(j, -2.6);
      c.globalAlpha = 0.5; c.fillStyle = '#fff'; for (const j of [6, 9, 12]) { c.beginPath(); c.arc(pts[j][0] - pts[j][2] * 0.3, pts[j][1] - pts[j][2] * 0.32, pts[j][2] * 0.27, 0, 7); c.fill(); } c.globalAlpha = 1;
    });
  });
  // 말랑한 머리
  r.ball(B, [0, -54, 0], [40 * n, 24, 37 * n], W, { line: ln, bias: 2 });
  const head = r.ball(H, P, R, W, { line: ln, bias: 8, gloss: 0.75 });
  for (const [lo, la, z] of [[-52, 40, 7], [-34, 56, 4.6], [50, 46, 5.6], [72, 24, 4.4], [-78, 18, 5], [150, 30, 9], [-150, 10, 7], [180, -10, 6]]) r.decal(head, lo * D, la * D, (k) => { k.fillStyle = dark(W, 0.14); k.beginPath(); k.ellipse(0, 0, z, z * 0.8, 0, 0, 7); k.fill(); });
  if (p.dirty) { r.decal(head, -0.9, -0.3, smudge); r.decal(head, 0.75, 0.5, smudge); }
  face(r, head, p, { lon: 25, lat: -3, mLat: -19, cheek: '#ff5f9e', eye: { w: 12.5, h: 16, col: '#7a4fe0', lid: W }, ms: 0.95 });
  const top = P[1] - R[1];
  // 어린이: 조개 머리핀, 완전체: 진주 왕관
  if (g === 1) r.decal(head, 42 * D, 42 * D, (k) => { k.lineJoin = 'round'; k.strokeStyle = '#a8621c'; k.lineWidth = 2.4; k.fillStyle = '#ffe08a'; k.beginPath(); k.moveTo(0, 12); for (let i = 0; i <= 5; i++) { const b = -2.75 + i * 0.47; k.quadraticCurveTo(C(b - 0.2) * 19, 3 + S(b - 0.2) * 19, C(b) * 16, 3 + S(b) * 16); } k.closePath(); k.fill(); k.stroke(); k.lineWidth = 1.8; for (const x of [-8, 0, 8]) { k.beginPath(); k.moveTo(0, 10); k.lineTo(x, -8); k.stroke(); } });
  if (g === 2) {
    r.ring(H, top + 13, 40, 38, 11, ['#ffe066', '#fab005'], { z: 42, line: '#a86a08', sag: 5 });
    for (let i = 0; i < 8; i++) { const a = i * 45 * D, x = S(a) * 39, z = C(a) * 37, hi = i % 2 ? 15 : 24; cone(r, H, [x, top + 9, z], [x * 1.1, top + 9 - hi, z * 1.1], 7.5, '#ffd43b', { line: '#a86a08', bias: 10 }); r.ball(H, [x * 1.11, top + 6 - hi, z * 1.11], i % 2 ? 4.6 : 6.4, '#fdf4ff', { line: '#a78bb8', gloss: 0.9, bias: 12 }); }
    for (let i = 0; i < 5; i++) { const a = t * 0.7 + i * 1.257; r.ball(B, [C(a) * 104, -92 + S(t * 1.3 + i * 2) * 30, -30 - Math.abs(S(a)) * 40], 6 + (i % 3) * 1.6, '#bfeaff', { line: '#6fb6e0', gloss: 0.9 }); }
  }
  p.headAt = [H, P, 62 * n];
  spots(p, [['nose', H, [0, -84, 58 * n], 11, 1], ['handL', B, tip[2], 20], ['handR', B, tip[3], 20], ['foot', B, tip[0], 17], ['foot', B, tip[1], 17], ['ear', H, [0, top + 4, 0], 24], ['tail', B, tip[4], 19], ['tail', B, tip[5], 19]]);
}

// 캐릭터별 대사(say)와 장기(talent)는 여기에 함께 적는다. voice/ 의 대사와 글자가 같아야 목소리가 나온다
export const MORE = {
  pong: {
    name: '퐁퐁이', kind: '층층 무지개 젤리', draw: pong, foods: [['🍇', '포도'], ['🍉', '수박'], ['🍓', '딸기']], yaw: 0.1, h: [160, 185, 205], mark: '●',
    sky: ['#ffb3d9', '#ffe0f0', '#fff8e0'], hill: ['#c9f2e3', '#9fe3d0', '#7fd3c4'], night: ['#3a1a56', '#6d3a8c', '#b06cc0'], egg: ['#fff0f8', '#ff8fc4'], hi: '퐁퐁! 나는 말랑말랑 젤리야',
    special: '무지개 젤리 분수!', say: { ear: '꼭대기가 탱글탱글하지?', tail: '탱글탱글, 간지러워!' }, talent: { act: 'boing', sfx: 'boing', icon: '🟣', name: '높이 튀기', say: '퐁! 퐁! 높이 튄다!' },
  },
  nyang: {
    name: '말랑냥', kind: '일곱 빛깔 꼬리 고양이', draw: nyang, foods: [['🐟', '물고기'], ['🍤', '새우'], ['🍓', '딸기']], yaw: -0.25, h: [180, 184, 190], mark: '♥',
    sky: ['#ffc9a3', '#ffe6c9', '#fffbe8'], hill: ['#ffd9b3', '#f7c08f', '#a8d98a'], night: ['#2b1b4d', '#5b3f86', '#b0709c'], egg: ['#fff6e8', '#ffab6b'], hi: '야옹! 내 꼬리는 일곱 빛깔이야',
    special: '무지개 발바닥 도장!', say: { ear: '쫑긋, 내 귀 귀엽지?', tail: '꼬리가 살랑, 일곱 빛깔이야!' }, talent: { act: 'roll', sfx: 'run', icon: '🧶', name: '데굴데굴', say: '데굴데굴, 굴러간다!' },
  },
  dino: {
    name: '도토룡', kind: '도토리 모자 아기 공룡', draw: dino, foods: [['🌰', '도토리'], ['🍎', '사과'], ['🍌', '바나나']], yaw: 0.4, h: [186, 194, 200], mark: '♣',
    sky: ['#9be3c0', '#dff7d9', '#fff7d0'], hill: ['#a5d977', '#7cc15a', '#5aa84a'], night: ['#0f2a40', '#1f5058', '#5a8c78'], egg: ['#f3ffe3', '#6cc36a'], hi: '크앙! 나는 아기 공룡이야',
    special: '쿵쿵 무지개 화산!', say: { ear: '내 도토리 모자 멋지지?', tail: '내 꼬리는 튼튼해!' }, talent: { act: 'roar', sfx: 'roar', icon: '🦖', name: '크아앙', say: '크아앙! 나 무섭지?' },
  },
  prism: {
    name: '프리즘', kind: '빛나는 보석 로봇', draw: prism, foods: [['🔋', '건전지'], ['🍬', '사탕'], ['🍎', '사과']], yaw: -0.2, h: [196, 198, 212], mark: '◆', stars: 1,
    sky: ['#5a6be0', '#9fb8ff', '#e8f0ff'], hill: ['#b9c4f0', '#93a3e0', '#7f8fd0'], night: ['#0c1238', '#26307a', '#5a6bc0'], egg: ['#eef4ff', '#6f8cff'], hi: '삐리빅! 나는 무지개 로봇이야',
    special: '무지개 레이저 쇼!', say: { ear: '안테나에 신호가 왔다!', tail: '슈웅, 로켓이 간지러워!' }, talent: { act: 'robot', sfx: 'robot', icon: '💡', name: '불빛 춤', say: '삐리빅! 불빛이 나온다!' },
  },
  gaon: {
    name: '가온', kind: '무지개 비늘 꼬마 용', draw: gaon, foods: [['🍠', '고구마'], ['🍖', '고기'], ['🍎', '사과']], yaw: 0.3, h: [184, 194, 208], mark: '▲',
    sky: ['#ff9a76', '#ffd19c', '#fff3cf'], hill: ['#e8a87c', '#c98562', '#8fae6a'], night: ['#2a1038', '#6a2a50', '#c0605a'], egg: ['#fff0dc', '#ff8a5c'], hi: '안녕! 나는 꼬마 용이야',
    special: '무지개 불꽃놀이!', say: { ear: '내 뿔 멋지지?', tail: '용 꼬리가 휙휙!' }, talent: { act: 'fire', sfx: 'fire', icon: '🔥', name: '무지개 불', say: '후우! 무지개 불이다!' },
  },
  narae: {
    name: '나래', kind: '유리 날개 나비 요정', draw: narae, foods: [['🍯', '꿀'], ['🍑', '복숭아'], ['🍓', '딸기']], yaw: 0.2, h: [206, 208, 212], mark: '✿', hover: 1,
    sky: ['#b5e8ff', '#e6f7ff', '#ffeaf6'], hill: ['#d3f0b8', '#aee09a', '#8bd08c'], night: ['#1d1a56', '#443a90', '#9a78c8'], egg: ['#fdf2ff', '#c79bff'], hi: '안녕! 나는 나비 요정이야',
    special: '무지개 꽃바람!', say: { ear: '더듬이가 간질간질!', tail: '날개가 반짝반짝하지?' }, talent: { act: 'flutter', sfx: 'float', icon: '🦋', name: '팔랑팔랑', say: '팔랑팔랑, 날아 볼게!' },
  },
  noeul: {
    name: '노을이', kind: '긴 꼬리깃 무지개 새', draw: noeul, foods: [['🌽', '옥수수'], ['🍇', '포도'], ['🍉', '수박']], yaw: -0.15, h: [182, 192, 204], mark: '♪',
    sky: ['#ff8f8f', '#ffc48a', '#ffefc0'], hill: ['#f0a37a', '#d98a78', '#a87a9a'], night: ['#2b1450', '#70306c', '#e0705a'], egg: ['#fff4e0', '#ff9f5a'], hi: '짹짹! 나는 노을에서 왔어',
    special: '무지개 깃털 폭풍!', say: { ear: '내 머리 깃털 멋지지?', tail: '꼬리 깃털이 활짝!' }, talent: { act: 'soar', sfx: 'chirp', icon: '🪽', name: '훨훨 날기', say: '훨훨, 하늘로 날아간다!' },
  },
  mumu: {
    name: '무무', kind: '꼬물꼬물 무지개 문어', draw: mumu, foods: [['🦐', '새우'], ['🐚', '조개'], ['🍓', '딸기']], yaw: 0.12, h: [166, 172, 196], mark: '◎',
    sky: ['#7fd8f0', '#c9f3fa', '#fff3fb'], hill: ['#a9e8dc', '#7fd6cf', '#f5dca6'], night: ['#0f1c52', '#2f3f94', '#8a6cc8'], egg: ['#fff0fa', '#ff8fd0'], hi: '뿌우! 나는 꼬물꼬물 문어야',
    special: '무지개 물감 팡팡!', say: { ear: '내 머리 말랑말랑하지?', tail: '다리가 꼬물꼬물!' }, talent: { act: 'ink', sfx: 'ink', icon: '🐙', name: '뿌우 물감', say: '뿌우! 무지개 물감이다!', count: 8 },
  },
};
for (const P of Object.values(MORE)) P.food = P.foods[0];
