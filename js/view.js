// 화면 전체 캔버스: 배경, 캐릭터 동작, 반짝이 효과
import { Rig, rot, frame, RAINBOW as RB, light, dark, star, boltShape, mix } from './rig.js';
import { PETS } from './pets.js';

const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2), S = Math.sin, PI = Math.PI;
const hump = (u) => S(Math.max(0, Math.min(1, u)) * PI);

// 동작: u는 0~1 진행도, p는 자세
const ACT = {
  wave: [2.0, (u, p) => { p.ar = Math.min(1, hump(u) * 1.6) * (0.85 + 0.25 * S(u * 26)); p.hr = 0.16 * hump(u); p.mouth = 0.55 * hump(u); p.eye = 'happy'; p.sway = S(u * 20) * 0.5; }],
  jump: [1.7, (u, p) => { const k = (u * 2) % 1, q = k < 0.18 ? -S((k / 0.18) * PI) * 0.16 : 0; p.sy += q; if (k > 0.18) { const v = (k - 0.18) / 0.82; p.y = -Math.sin(v * PI) * 62; p.sy += 0.1 * Math.cos(v * PI * 2) * 0.6; p.al = p.ar = 0.7 * hump(v); p.ear = 1.2 * Math.cos(v * PI); p.flap = hump(v) * 1.2; } p.eye = 'happy'; p.mouth = 0.7; }],
  dance: [4.2, (u, p) => { const b = u * 16 * PI / 2; p.roll = 0.15 * S(b); p.y = -Math.abs(S(b)) * 14; p.yaw += 0.55 * S(b / 2); p.hr = -0.22 * S(b); p.al = 0.5 + 0.5 * S(b); p.ar = 0.5 - 0.5 * S(b); p.step = S(b); p.sway = S(b); p.flap = S(b) * 0.6; p.eye = u % 0.25 < 0.12 ? 'happy' : 'spark'; p.mouth = 0.5 + 0.3 * S(b * 2); }],
  spin: [1.8, (u, p) => { p.yaw += ease(u) * PI * 4; p.y = -hump(u) * 34; p.al = p.ar = hump(u); p.sway = hump(u) * 1.6; p.eye = 'happy'; p.mouth = 0.6; p.flap = hump(u); }],
  special: [4.0, (u, p) => { if (u < 0.28) { const k = u / 0.28; p.sy -= 0.13 * k; p.power = k; p.eye = 'open'; p.roll = S(u * 220) * 0.015 * k; } else { const k = (u - 0.28) / 0.72; p.y = -Math.min(1, k * 5) * Math.min(1, (1 - k) * 5) * 58 - S(k * 14) * 4; p.al = p.ar = Math.min(1, (1 - k) * 4); p.power = Math.min(1, (1 - k) * 3); p.hp = 0.2; p.eye = 'spark'; p.mouth = 0.9 * Math.min(1, (1 - k) * 4); p.flap = S(k * 30) * 0.9; p.sway = S(k * 16); } }],
  tickle: [1.5, (u, p) => { p.roll = S(u * 44) * 0.07 * hump(u); p.sy -= 0.05 * Math.abs(S(u * 30)); p.al = p.ar = 0.35 * hump(u); p.eye = 'happy'; p.mouth = 0.7 * hump(u) + 0.1; p.hr = S(u * 24) * 0.12; }],
  love: [1.8, (u, p) => { p.hr = 0.22 * S(u * PI * 2); p.hp = 0.1; p.eye = 'happy'; p.sway = S(u * 18); p.ear = 0.6; }],
  cheek: [1.4, (u, p) => { p.yaw += 0.3 * hump(u); p.al = p.ar = 0.6 * hump(u); p.eye = 'happy'; p.hp = -0.08; p.mouth = 0.25; }],
  eat: [1.3, (u, p) => { p.mouth = 0.5 * Math.abs(S(u * 14)); p.hp = 0.05 * S(u * 28); p.eye = 'happy'; p.sy += 0.02 * S(u * 28); }],
  open: [0.7, (u, p) => { p.mouth = 1; p.hp = 0.05; }],
  think: [1.6, (u, p) => { p.hr = 0.32 * hump(u); p.lx = 0.8; p.ly = -0.8; p.mouth = 0.15; p.ear = hump(u); }],
  happy: [1.3, (u, p) => { const v = (u * 2) % 1; p.y = -hump(v) * 26; p.al = p.ar = 0.8 * hump(u); p.eye = 'spark'; p.mouth = 0.8; p.flap = hump(v); p.sway = S(u * 20); }],
  yawn: [2.2, (u, p) => { p.mouth = 0.95 * hump(u); p.hp = 0.16 * hump(u); p.eye = u > 0.15 && u < 0.85 ? 'sleep' : 'sleepy'; }],
  shake: [1.2, (u, p) => { p.yaw += S(u * 50) * 0.35 * hump(u); p.roll = S(u * 50 + 1) * 0.06 * hump(u); p.eye = 'sleep'; p.sway = S(u * 40) * 2; }],
  cast: [1.5, (u, p) => { p.yaw += 0.35; p.ar = p.al = Math.min(1, hump(u) * 1.8); p.power = hump(u); p.y = -hump(u) * 20; p.eye = 'spark'; p.mouth = 0.8; p.flap = hump(u); }],
  // 만지기·같이 놀기
  sneeze: [1.7, (u, p) => { if (u < 0.55) { const k = u / 0.55; p.hp = 0.24 * k; p.mouth = 0.45 * k; p.eye = 'sleepy'; p.sy += 0.05 * k; } else { const k = (u - 0.55) / 0.45; p.hp = -0.3 * hump(k); p.y = -hump(Math.min(1, k * 2)) * 12; p.mouth = 1 - k; p.eye = k < 0.6 ? 'sleep' : 'open'; p.sy -= 0.08 * hump(k); p.sway = hump(k) * 2; } }],
  hand: [1.6, (u, p) => { const k = Math.min(1, hump(u) * 2); p.ar = k * (0.6 + 0.22 * S(u * 30)); p.eye = 'happy'; p.mouth = 0.5 * k; p.hr = 0.12 * k; }],
  stomp: [1.5, (u, p) => { p.step = S(u * 34); p.y = -Math.abs(S(u * 34)) * 7; p.eye = 'happy'; p.mouth = 0.6; p.roll = S(u * 34) * 0.05; }],
  ears: [1.4, (u, p) => { p.ear = 1.3 * S(u * 32) * hump(u); p.hr = 0.14 * S(u * 12); p.eye = 'spark'; p.sy += 0.03 * S(u * 26); }],
  wag: [1.8, (u, p) => { p.sway = S(u * 38) * 2 * hump(u); p.yaw += 0.7 * hump(u); p.eye = 'happy'; p.mouth = 0.4; }],
  hug: [2.4, (u, p) => { const k = Math.min(1, hump(u) * 1.7); p.sx = 1 + 0.17 * k; p.al = p.ar = 0.5 * k; p.hr = 0.16 * S(u * 9) * k; p.eye = 'happy'; p.hp = 0.08 * k; }],
  laugh: [2.4, (u, p) => { p.roll = S(u * 34) * 0.15 * hump(u); p.y = -Math.abs(S(u * 34)) * 12; p.al = p.ar = 0.5 + 0.2 * S(u * 40); p.eye = 'happy'; p.mouth = 0.75 + 0.25 * S(u * 44); p.hp = 0.12; }],
  hide: [6, (u, p) => { const k = ease(Math.min(1, u * 10)); p.yaw = p.yaw * (1 - k) + PI * k; p.sy -= 0.07 * k; p.sway = 0.8 * S(u * 40); p.roll = 0.05 * S(u * 30) * k; }],
  peek: [1.6, (u, p) => { p.yaw += PI * (1 - ease(Math.min(1, u * 4.5))); p.al = p.ar = Math.min(1, hump(u) * 1.8); p.y = -hump(Math.min(1, u * 1.6)) * 30; p.eye = 'spark'; p.mouth = 0.95 * Math.min(1, hump(u) * 2); p.flap = hump(u); }],
  fiveR: [7, (u, p) => { const k = Math.min(1, u * 16) * Math.min(1, (1 - u) * 16); p.ar = k * (0.95 + 0.05 * S(u * 60)); p.hr = 0.1 * k; p.eye = 'spark'; p.mouth = 0.5 * k; p.yaw *= 1 - k; }],
  fiveL: [7, (u, p) => { const k = Math.min(1, u * 16) * Math.min(1, (1 - u) * 16); p.al = k * (0.95 + 0.05 * S(u * 60)); p.hr = -0.1 * k; p.eye = 'spark'; p.mouth = 0.5 * k; p.yaw *= 1 - k; }],
  catch: [1.1, (u, p) => { p.al = p.ar = Math.min(1, hump(u) * 1.7); p.y = -hump(u) * 32; p.eye = 'happy'; p.mouth = 0.8 * hump(u); p.flap = hump(u); }],
  throw: [0.9, (u, p) => { p.ar = u < 0.45 ? u / 0.45 : Math.max(0, 1 - (u - 0.45) * 4); p.roll = -0.12 * hump(u); p.y = -hump(u) * 10; p.eye = 'spark'; p.mouth = 0.5; }],
  dizzy: [3.8, (u, p) => { const k = 1 - u * u; p.roll = 0.24 * S(u * 24) * k; p.run = 0.16 * S(u * 13) * k; p.hr = 0.3 * S(u * 24 + 1) * k; p.hy = 0.6 * S(u * 18) * k; p.step = S(u * 40) * k; p.al = p.ar = 0.35 * k; p.eye = u < 0.86 ? 'dizzy' : 'happy'; p.mouth = 0.35 + 0.15 * S(u * 30); }],
  fart: [1.9, (u, p) => { if (u < 0.35) { const k = u / 0.35; p.sy -= 0.14 * k; p.eye = 'sleep'; p.roll = S(u * 160) * 0.02 * k; } else { const k = (u - 0.35) / 0.65; p.y = -hump(Math.min(1, k * 1.8)) * 34; p.eye = k < 0.45 ? 'open' : 'happy'; p.mouth = 0.8 * hump(k); p.al = p.ar = 0.7 * hump(k); } p.yaw += 0.8 * hump(u); }],
  freeze: [2.4, (u, p) => { const k = hump(u); p.roll = S(u * 190) * 0.035 * k; p.al = p.ar = 0.9 * Math.min(1, k * 1.6); p.eye = u < 0.8 ? 'sleep' : 'spark'; p.mouth = 0.55 * k; p.hp = -0.1 * k; p.sy -= 0.05 * k; }],
  hold: [30, (u, p) => { const t = u * 30; p.sx = 1.05; p.eye = 'sleep'; p.roll = S(t * 34) * 0.02; p.al = p.ar = 0.25; p.mouth = 0; p.sy -= 0.03; }],
  // 캐릭터별 장기
  float: [4.2, (u, p) => { const k = Math.min(1, hump(u) * 1.5); p.y = -72 * k + S(u * 22) * 6 * k; p.roll = 0.12 * S(u * 13) * k; p.al = p.ar = (0.5 + 0.3 * S(u * 26)) * k; p.eye = 'happy'; p.mouth = 0.4 * k; p.sway = S(u * 16); }],
  run: [3.6, (u, p) => { const k = Math.min(1, u * 8) * Math.min(1, (1 - u) * 8); p.run = S(u * PI * 4); p.yaw = p.yaw * (1 - k) + Math.max(-1, Math.min(1, Math.cos(u * PI * 4) * 2.4)) * 1.15 * k; p.step = S(u * 90) * k; p.y = -Math.abs(S(u * 90)) * 13 * k; p.eye = 'spark'; p.mouth = 0.6 * k; p.sway = S(u * 50) * k; p.ear = 0.8 * k; }],
  twinkle: [3.4, (u, p) => { p.yaw += ease(u) * PI * 2; p.y = -hump(u) * 26; p.power = 0.7 * hump(u); p.al = p.ar = hump(u); p.eye = 'spark'; p.mouth = 0.5 * hump(u); p.flap = S(u * 40) * hump(u); p.sway = hump(u) * 1.4; }],
  boing: [3.6, (u, p) => { const k = (u * 4) % 1, q = k < 0.2 ? S((k / 0.2) * PI) : 0; p.sy -= 0.3 * q; if (k > 0.2) { const v = (k - 0.2) / 0.8; p.y = -S(v * PI) * (55 + 30 * S(u * PI)); p.sy += 0.14 * Math.cos(v * PI * 2); p.al = p.ar = 0.8 * hump(v); p.yaw += u > 0.5 && u < 0.75 ? v * PI * 2 : 0; } p.eye = 'happy'; p.mouth = 0.7; }],
  roll: [3.4, (u, p) => { const k = Math.min(1, u * 7) * Math.min(1, (1 - u) * 7); p.run = S(u * PI * 2) * 0.9; p.roll = -Math.cos(u * PI * 2) * 0.35 * k + S(u * PI * 2) * PI * 2 * 1; p.y = -88 * (1 - Math.cos(p.roll)) - 6 * Math.abs(S(u * 40)) * k; p.al = p.ar = 0.5 * k; p.eye = 'happy'; p.mouth = 0.5 * k; p.sway = S(u * 40) * k; }],
  roar: [2.8, (u, p) => { if (u < 0.3) { const k = u / 0.3; p.hp = -0.2 * k; p.sy += 0.06 * k; p.eye = 'sleep'; } else { const k = Math.min(1, (u - 0.3) * 8) * Math.min(1, (1 - u) * 6); p.hp = 0.16 * k; p.mouth = 1.15 * k; p.al = p.ar = k; p.roll = S(u * 150) * 0.03 * k; p.eye = 'open'; p.step = S(u * 50) * k; p.sx = 1 + 0.09 * k; } }],
  robot: [4.2, (u, p) => { const k = Math.min(1, u * 8) * Math.min(1, (1 - u) * 8), q = Math.floor(u * 12), v = Math.min(1, ((u * 12) % 1) * 5), a = [0.9, 0.1, 0.5, 1, 0, 0.7], f = (i) => a[((i % 6) + 6) % 6]; p.al = (f(q - 1) + (f(q) - f(q - 1)) * v) * k; p.ar = (f(q + 2) + (f(q + 3) - f(q + 2)) * v) * k; p.hr = (q % 2 ? 0.2 : -0.2) * v * k; p.yaw += (q % 4 < 2 ? 0.35 : -0.35) * k; p.y = -Math.abs(S(u * 12 * PI)) * 9; p.power = (0.35 + 0.35 * S(u * 40)) * k; p.eye = q % 2 ? 'happy' : 'spark'; p.mouth = 0.5; }],
  fire: [3.0, (u, p) => { if (u < 0.25) { const k = u / 0.25; p.hp = -0.22 * k; p.sy += 0.07 * k; p.eye = 'sleep'; } else { const k = Math.min(1, (u - 0.25) * 9) * Math.min(1, (1 - u) * 7); p.yaw = p.yaw * (1 - k) + 0.75 * k; p.mouth = 0.95 * k; p.hp = 0.06 * k; p.eye = 'open'; p.flap = S(u * 50) * k; p.al = p.ar = 0.5 * k; } }],
  flutter: [4.4, (u, p) => { const k = Math.min(1, u * 7) * Math.min(1, (1 - u) * 7); p.run = S(u * PI * 4) * 0.55 * k; p.y = (-52 + 26 * S(u * PI * 8)) * k; p.roll = -Math.cos(u * PI * 4) * 0.16 * k; p.flap = S(u * 90) * k; p.al = p.ar = 0.6 * k; p.eye = 'happy'; p.mouth = 0.4 * k; }],
  soar: [4.2, (u, p) => { const k = Math.min(1, u * 6) * Math.min(1, (1 - u) * 6); p.run = S(u * PI * 2) * 1.1 * k; p.yaw = p.yaw * (1 - k) + Math.cos(u * PI * 2) * 0.9 * k; p.roll = Math.cos(u * PI * 2) * 0.22 * k; p.y = (-74 - 18 * S(u * PI * 6)) * k; p.al = p.ar = (0.55 + 0.5 * S(u * 60)) * k; p.flap = S(u * 60) * k; p.sway = S(u * 14); p.eye = 'spark'; p.mouth = 0.4 * k; }],
  ink: [3.0, (u, p) => { if (u < 0.3) { const k = u / 0.3; p.sx = 1 + 0.1 * k; p.sy += 0.05 * k; p.hp = -0.18 * k; p.eye = 'sleep'; } else { const k = Math.min(1, (u - 0.3) * 9) * Math.min(1, (1 - u) * 6); p.mouth = 0.9 * k; p.hp = 0.06 * k; p.sx = 1 - 0.06 * k; p.al = p.ar = k; p.eye = 'spark'; p.y = -14 * k * Math.abs(S(u * 24)); p.roll = S(u * 60) * 0.03 * k; } }],
  grow: [3.4, (u, p) => { p.yaw += u * u * PI * 8; p.y = -hump(u) * 40; p.power = hump(u); p.sx = p.sy = 1 + 0.12 * S(u * 60) * (u < 0.6 ? u : 0); p.eye = 'happy'; }],
};
export const ACTS = Object.keys(ACT);
const FX = ['dizzy', 'freeze', 'special', 'cast', 'float', 'run', 'twinkle', 'boing', 'roar', 'robot', 'fire', 'flutter', 'soar', 'ink'];

export class View {
  constructor(cv) {
    this.cv = cv; this.c = cv.getContext('2d'); this.rig = new Rig(this.c);
    this.pos = { x: 0.5, y: 0.8, h: 0.42 }; this.to = { ...this.pos };
    this.uy = 0; this.vy = 0; this.up = 0; this.parts = []; this.foam = []; this.t = 0; this.blinkT = 2; this.act = null; this.queue = [];
    this.mood = 'open'; this.night = 0; this.white = 0; this.egg = null; this.id = null; this.g = 0; this.look = [0, 0]; this.dirty = false; this.shakeT = 0;
    this.hold = false; this.box = { x: 0, y: 0, r: 60 }; this.mouth = { x: 0, y: 0 };
    this.fit(); addEventListener('resize', () => this.fit());
    let last = performance.now();
    const loop = (n) => { requestAnimationFrame(loop); const dt = Math.min(0.05, (n - last) / 1000); last = n; if (!document.hidden) { this.step(dt); this.draw(); } };
    requestAnimationFrame(loop); this.bind();
  }
  fit() { this.W = innerWidth; this.H = innerHeight; this.d = Math.min(devicePixelRatio || 1, 2); this.cv.width = this.W * this.d; this.cv.height = this.H * this.d; this.land = this.W > this.H; }
  place(x, y, h, now) { this.to = { x, y, h }; if (now) this.pos = { ...this.to }; }
  set(id, g) { this.id = id; this.g = g; this.egg = null; }
  play(n, then) { if (ACT[n]) { this.act = { n, t: 0, then }; if (FX.includes(n)) this.fx = 0; } }

  // 누른 곳이 어느 부위인지: 코, 손, 발, 귀(뿔), 꼬리가 먼저, 아니면 머리·볼·배
  zone(x, y) {
    let best = null, bd = 1; for (const q of this.spots || []) { const d = Math.hypot(x - q.x, y - q.y) / q.r; if (d < bd) { bd = d; best = q.n; } }
    if (best) return best; const hd = this.head || this.box, dy = y - hd.y;
    return dy < -hd.r * 0.25 ? 'head' : dy < hd.r * 0.75 ? 'cheek' : 'belly';
  }
  spot(n) { return (this.spots || []).find((q) => q.n === n) || this.box; }
  // 배경에서 누른 것: 구름, 꽃, 무지개
  scenery(x, y) {
    const W = this.W, H = this.H, gy = Math.min(H * 0.98, this.pos.y * H), par = S(this.uy) * 26 + S(this.t * 0.15) * 6;
    for (const c of this.clouds(par)) if (Math.hypot((x - c.x - c.z) * 0.6, y - c.y) < c.z * 1.35) return { n: 'cloud', ...c };
    for (const f of this.flowers(gy, par)) if (Math.hypot(x - f.x, y - f.y) < 30) return { n: 'flower', ...f };
    const R = Math.min(W * 0.62, gy * 0.92), cx = W / 2 - par * 0.35, d = Math.hypot(x - cx, y - gy - 10);
    if (y < gy && d < R + 22 && d > R * 0.762 - 22) return { n: 'rainbow', i: Math.max(0, Math.min(7, Math.floor((1 - Math.atan2(gy + 10 - y, x - cx) / PI) * 8))) };
    return null;
  }
  clouds(par) { return [[0.12, 0.2, 1], [0.8, 0.14, 0.8], [0.55, 0.3, 0.55]].map(([fx, fy, s], i) => ({ x: ((fx * this.W + this.t * (4 + i * 2)) % (this.W + 200)) - 100 - par * 0.5, y: this.H * fy, z: s * 30 })); }
  flowers(gy, par) { return Array.from({ length: 11 }, (_, i) => ({ x: (i * 0.097 + 0.03) * this.W - par * 1.7, y: gy + ((i * 37) % 60) / 100 * (this.H - gy) * 0.8 - this.H * 0.02, r: 4 + (i % 3) * 1.6 })); }

  // 손가락: 밀면 돌아가고, 톡 누르면 부위별 반응, 왔다 갔다 문지르면 쓰다듬기, 꾹 누르면 안기
  bind() {
    let s = null; const cv = this.cv;
    const near = (e) => { const b = this.box; return Math.hypot(e.clientX - b.x, (e.clientY - b.y) * 0.85) < b.r * 1.25; };
    cv.addEventListener('pointerdown', (e) => {
      if (this.onDown && this.onDown(e)) return;
      this.drop = false; this.look = [0, 0]; s = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, d: 0, dirx: 0, flips: 0, on: near(e), t: performance.now() }; this.hold = true;
      if (s.on && this.onHold) { const q = s; setTimeout(() => { if (s === q && q.d < 14 && this.onHold) { q.long = true; this.onHold(q.x, q.y); } }, 600); }
      if (!s.on && this.onSlide) s.slide = this.onSlide(e.clientX, e.clientY);
      try { cv.setPointerCapture(e.pointerId); } catch { /* 무시 */ }
    });
    cv.addEventListener('pointermove', (e) => {
      if (this.onMove && this.onMove(e)) return;
      if (!s) return; const dx = e.clientX - s.lx, dy = e.clientY - s.ly; s.lx = e.clientX; s.ly = e.clientY; s.d += Math.hypot(dx, dy);
      if (this.drop) { s = null; this.hold = false; this.drop = false; return; }
      if (s.slide) { this.onSlide && this.onSlide(e.clientX, e.clientY); return; }
      if (this.lock) return;
      this.uy += dx * 0.011; this.vy = dx * 0.011 * 60; this.up = Math.max(-0.4, Math.min(0.4, this.up - dy * 0.005));
      if (Math.abs(dx) > 2) { const k = Math.sign(dx); if (s.dirx && k !== s.dirx) { s.flips++; if (s.flips % 3 === 0 && s.on && this.onPet) this.onPet(e.clientX, e.clientY); } s.dirx = k; }
    });
    const up = (e) => {
      if (this.onUp && this.onUp(e)) { s = null; this.hold = false; return; }
      if (s && (s.long || s.slide)) { /* 이미 반응함 */ } else if (s && s.d < 12 && s.on && this.onTap) this.onTap(this.zone(e.clientX, e.clientY), e.clientX, e.clientY);
      else if (s && s.d < 12 && this.onSky) this.onSky(e.clientX, e.clientY);
      s = null; this.hold = false;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { s = null; this.hold = false; });
  }

  // ---- 효과 ----
  spark(kind, x, y, n = 8, o = {}) {
    for (let i = 0; i < n && this.parts.length < 260; i++) {
      const a = o.a ?? Math.random() * PI * 2, v = (o.v ?? 150) * (0.4 + Math.random() * 0.8);
      this.parts.push({ kind, x: x + (Math.random() - 0.5) * (o.spread ?? 20), y: y + (Math.random() - 0.5) * (o.spread ?? 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ?? 60), g: o.g ?? 160, t: 0, life: (o.life ?? 1.1) * (0.7 + Math.random() * 0.6), s: (o.s ?? 12) * (0.7 + Math.random() * 0.7), col: o.col || RB[(Math.random() * 7) | 0], r: Math.random() * 6, w: (Math.random() - 0.5) * 7, text: o.text });
    }
  }
  // 화면에 번지는 물감 자국
  splat() { this.parts.push({ kind: 'splat', x: Math.random() * this.W, y: this.H * (0.05 + Math.random() * 0.8), vx: 0, vy: 0, g: 0, t: 0, life: 1.8, s: 26 + Math.random() * 34, col: RB[(Math.random() * 7) | 0], r: Math.random() * 6, w: 0 }); }
  fly(text, x0, y0, x1, y1, dur, size, done) { this.parts.push({ kind: 'fly', text, x0, y0, x1, y1, x: x0, y: y0, t: 0, life: dur, s: size, done, col: '#fff', r: 0, w: 0 }); }
  confetti() { this.spark('conf', this.W / 2, this.H * 0.3, 70, { v: 420, up: 220, g: 420, life: 2.2, s: 11, spread: 80 }); }

  step(dt) {
    this.t += dt; const k = 1 - Math.exp(-dt * 5);
    // 여러 바퀴 빠르게 돌리면 어지러워한다
    const du = Math.abs(this.uy - (this.uy0 ?? this.uy)); this.uy0 = this.uy; this.turn = du / dt > 3.5 ? (this.turn || 0) + du : Math.max(0, (this.turn || 0) - dt * 4);
    if (this.turn > PI * 5) { this.turn = 0; if (this.onDizzy) { this.vy = 0; this.drop = true; this.onDizzy(); } }
    for (const q of ['x', 'y', 'h']) this.pos[q] += (this.to[q] - this.pos[q]) * k;
    if (!this.hold) {
      this.uy += this.vy * dt; this.vy *= Math.exp(-dt * 2.6);
      if (Math.abs(this.vy) < 1.2) { const n = Math.round(this.uy / (PI * 2)) * PI * 2; this.uy += (n - this.uy) * (1 - Math.exp(-dt * 2.2)); }
      this.up *= Math.exp(-dt * 2.5);
    }
    this.night += ((this.nightTo || 0) - this.night) * (1 - Math.exp(-dt * 3));
    this.white = Math.max(0, this.white - dt * 1.4); this.shakeT = Math.max(0, this.shakeT - dt);
    this.blinkT -= dt; if (this.blinkT < -0.16) this.blinkT = 1.8 + Math.random() * 3;
    if (this.act) { this.act.t += dt; const a = this.act; if (FX.includes(a.n)) this.effects(a, dt); if (a.t >= ACT[a.n][0]) { this.act = null; if (a.then) a.then(); } }
    this.parts = this.parts.filter((q) => {
      q.t += dt; if (q.kind === 'fly') { const u = Math.min(1, q.t / q.life), e = ease(u); q.x = q.x0 + (q.x1 - q.x0) * e; q.y = q.y0 + (q.y1 - q.y0) * e - hump(u) * 90; if (u >= 1) { if (q.done) q.done(); return false; } return true; }
      if (q.wait) { q.wait -= dt; q.t = 0; return true; }
      q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.w * dt; return q.t < q.life;
    });
    this.foam = this.foam.filter((f) => !f.gone || (f.s -= dt * 60) > 1);
    if (this.mood === 'sleep' && Math.random() < dt * 0.9) this.spark('text', this.box.x + this.box.r * 0.6, this.box.y - this.box.r * 0.7, 1, { text: 'z', v: 20, a: -1, up: 26, g: -10, life: 2.4, s: 26, col: '#ffffff' });
  }

  // 필살기 효과
  effects(a, dt) {
    const b = this.box, u = a.t / ACT[a.n][0];
    if (a.n === 'cast') { if (u > 0.3 && Math.random() < dt * 40) this.spark('star', b.x, b.y, 1, { v: 260 }); return; }
    if (a.n === 'dizzy') { const h = this.head || b; if (u < 0.85 && Math.random() < dt * 34) { const an = a.t * 6; this.spark('star', h.x + Math.cos(an) * h.r * 0.95, h.y - h.r * 0.95 + S(an) * h.r * 0.25, 1, { v: 8, up: 0, g: 10, life: 0.6, s: 12, spread: 4 }); } return; }
    if (a.n === 'freeze') { const h = this.head || b; if (Math.random() < dt * 14) this.spark('text', h.x, h.y - h.r * 0.6, 1, { text: '❄️', v: 60, up: 40, g: 90, life: 1.2, s: 22, spread: h.r * 1.4 }); return; }
    if (a.n === 'float') { if (Math.random() < dt * 16) this.spark(Math.random() < 0.5 ? 'heart' : 'dot', b.x, b.y + b.r * 0.4, 1, { v: 60, up: -40, g: 60, s: 12, spread: b.r * 1.3 }); return; }
    if (a.n === 'run') { if (Math.random() < dt * 45) this.spark(Math.random() < 0.35 ? 'star' : 'dot', b.x, b.y + b.r * 0.75, 1, { v: 40, up: 50, g: 90, s: 10, life: 0.8, spread: b.r * 0.8 }); return; }
    if (a.n === 'twinkle') { if (Math.random() < dt * 60) this.spark('star', Math.random() * this.W, -20, 1, { v: 30, up: -170, g: 150, life: 2.2, s: 15 }); return; }
    if (a.n === 'boing') { const k = (u * 4) % 1; if (k < 0.08 && Math.random() < dt * 90) this.spark('drop', b.x, b.y + b.r * 0.8, 3, { v: 200, up: 90, g: 420, s: 11, spread: b.r }); return; }
    if (a.n === 'roar') { if (u > 0.32 && u < 0.85 && Math.random() < dt * 24) { this.spark('text', this.mouth.x, this.mouth.y, 1, { text: ['크', '아', '앙', '!'][(Math.random() * 4) | 0], v: 260, up: 40, g: 0, life: 1, s: 38 }); this.shakeT = 0.05; } return; }
    if (a.n === 'robot') { if (Math.random() < dt * 12) this.parts.push({ kind: 'beam', x: b.x, y: b.y + b.r * 0.2, vx: 0, vy: 0, g: 0, t: 0, life: 0.45, s: b.r * 2.4, col: RB[(Math.random() * 7) | 0], r: Math.random() * 6.3, w: 1.5 }); return; }
    if (a.n === 'fire') { if (u > 0.28 && u < 0.88) for (let i = 0; i < 2; i++) this.spark(Math.random() < 0.7 ? 'dot' : 'star', this.mouth.x + 12, this.mouth.y, 1, { a: 0.08 + (Math.random() - 0.5) * 0.5, v: 520, up: 0, g: -60, life: 0.9, s: 17, spread: 6 }); return; }
    if (a.n === 'flutter') { if (Math.random() < dt * 30) this.spark(Math.random() < 0.5 ? 'star' : 'dot', b.x, b.y, 1, { v: 40, up: -20, g: 70, s: 10, life: 1.6, spread: b.r * 1.2 }); return; }
    if (a.n === 'soar') { if (Math.random() < dt * 26) this.spark('leaf', b.x, b.y + b.r * 0.2, 1, { v: 50, up: 0, g: 60, s: 15, life: 1.6, spread: b.r }); return; }
    if (a.n === 'ink') { if (u > 0.33 && u < 0.85) { for (let i = 0; i < 2; i++) this.spark('drop', this.mouth.x, this.mouth.y, 1, { a: -PI / 2 + (Math.random() - 0.5) * 2, v: 560, up: 40, g: 620, life: 1.5, s: 17, spread: 6 }); if (Math.random() < dt * 9) this.splat(); } return; }
    if (u < 0.28) { if (Math.random() < dt * 40) { const an = Math.random() * 6.3, R = b.r * 2.2; this.parts.push({ kind: 'dot', x: b.x + Math.cos(an) * R, y: b.y + S(an) * R, vx: -Math.cos(an) * R * 1.6, vy: -S(an) * R * 1.6, g: 0, t: 0, life: 0.55, s: 7, col: RB[(Math.random() * 7) | 0], r: 0, w: 0 }); } return; }
    if (u > 0.9) return;
    this.fx = (this.fx || 0) - dt;
    if (this.fx > 0) return;
    if (this.id === 'mong') { this.fx = 0.05; this.spark(['star', 'heart', 'drop', 'conf'][(Math.random() * 4) | 0], Math.random() * this.W, -20, 1, { v: 40, up: -190, g: 220, life: 2, s: 20 }); } else if (this.id === 'bolt') {
      this.fx = 0.17; const x = Math.random() * this.W, pts = [[b.x + (x - b.x) * 0.1, b.y - b.r * 0.3]]; for (let i = 1; i <= 7; i++) pts.push([b.x + (x - b.x) * (i / 7) + (Math.random() - 0.5) * 70, b.y - b.r * 0.3 + (Math.random() * this.H * 0.9 - this.H * 0.5) * (i / 7)]);
      this.parts.push({ kind: 'bolt', pts, x: 0, y: 0, vx: 0, vy: 0, g: 0, t: 0, life: 0.38, s: 1, col: RB[(Math.random() * 7) | 0], r: 0, w: 0 }); this.shakeT = 0.12;
    } else if (this.id === 'pong') { this.fx = 0.03; const an = -PI / 2 + (Math.random() - 0.5) * 0.9; this.spark(Math.random() < 0.7 ? 'drop' : 'dot', b.x, b.y - b.r * 0.7, 2, { a: an, v: 640, up: 60, g: 620, life: 2, s: 17 }); } else if (this.id === 'nyang') {
      this.fx = 0.09; this.parts.push({ kind: 'paw', x: Math.random() * this.W, y: this.H * (0.08 + Math.random() * 0.8), vx: 0, vy: 0, g: 0, t: 0, life: 1.3, s: 26 + Math.random() * 26, col: RB[(Math.random() * 7) | 0], r: (Math.random() - 0.5) * 0.9, w: 0 });
    } else if (this.id === 'dino') { this.fx = 0.035; this.shakeT = 0.1; const x = this.W * [0.12, 0.88, 0.5][(Math.random() * 3) | 0]; this.spark(Math.random() < 0.6 ? 'dot' : 'star', x, this.pos.y * this.H, 2, { a: -PI / 2 + (Math.random() - 0.5) * 0.6, v: 760, up: 80, g: 700, life: 2, s: 19 }); } else if (this.id === 'prism') {
      this.fx = 0.05; this.parts.push({ kind: 'beam', x: b.x, y: b.y + b.r * 0.2, vx: 0, vy: 0, g: 0, t: 0, life: 0.6, s: Math.hypot(this.W, this.H), col: RB[(Math.random() * 7) | 0], r: a.t * 2.4 + ((Math.random() * 7) | 0) * 0.9, w: 0.9 });
    } else if (this.id === 'gaon') { this.fx = 0.24; const x = this.W * (0.08 + Math.random() * 0.84), y = this.H * (0.06 + Math.random() * 0.45), col = RB[(Math.random() * 7) | 0]; for (let i = 0; i < 16; i++) this.spark(i % 2 ? 'star' : 'dot', x, y, 1, { a: (i / 16) * PI * 2, v: 240, up: 0, g: 90, life: 1.2, s: 10, col, spread: 2 }); this.white = Math.max(this.white, 0.12); } else if (this.id === 'narae') {
      this.fx = 0.03; this.spark(Math.random() < 0.75 ? 'flower' : 'heart', -20, Math.random() * this.H * 0.9, 1, { a: -0.1, v: 520, up: 20, g: 40, life: 2.6, s: 17 });
    } else if (this.id === 'noeul') { this.fx = 0.028; const an = a.t * 5 + Math.random(), R = b.r * (0.5 + Math.random() * 2.2); this.spark('leaf', b.x + Math.cos(an) * R, b.y + S(an) * R * 0.7, 1, { a: an + PI / 2, v: 330, up: 30, g: 30, life: 1.5, s: 22, spread: 6 }); } else if (this.id === 'mumu') { this.fx = 0.05; for (let i = 0; i < 8; i++) this.spark(i % 2 ? 'drop' : 'dot', b.x, b.y, 1, { a: (i / 8) * PI * 2 + a.t * 3, v: 520, up: 0, g: 120, life: 1.3, s: 14, col: RB[i % 7], spread: 4 }); if (Math.random() < 0.3) this.splat(); } else { this.fx = 0.022; const an = a.t * 7, R = b.r * (0.8 + (u - 0.28) * 3); for (const h of [0, 2.09, 4.19]) this.spark('star', b.x + Math.cos(an + h) * R, b.y + S(an + h) * R * 0.6, 1, { v: 30, up: 10, g: 30, life: 1.3, s: 15, spread: 6 }); }
  }

  pose() {
    const t = this.t, sl = this.mood === 'sleep', P = PETS[this.id];
    const p = { t, B: null, yaw: P.yaw * (0.55 + 0.45 * S(t * 0.55)) + this.uy, pitch: -0.07 + this.up, roll: 0, y: 0, sx: 1, sy: 1 + (sl ? 0.03 : 0.012) * S(t * (sl ? 1.4 : 2.2)), hy: 0.1 * S(t * 0.8), hp: 0.02 * S(t * 1.1), hr: 0.03 * S(t * 0.7), al: 0, ar: 0, step: 0, sway: 0.25 * S(t * 1.7), ear: 0.15 * Math.max(0, S(t * 0.9) - 0.8) * 5, flap: 0, power: 0, blink: this.blinkT < 0 ? 1 - Math.abs(this.blinkT + 0.08) / 0.08 : 0, lx: S(t * 0.6), ly: 0, mouth: 0, eye: this.mood, dirty: this.dirty };
    if (sl) { p.blink = 0; p.hr = 0.12; p.hp = -0.12; p.yaw = P.yaw * 0.6 + this.uy; }
    if (this.mood === 'sad') p.hp = -0.12;
    if (P.hover) { p.y -= 7 + 4 * S(t * 2); p.flap += 0.12 * S(t * 9); }
    if (this.id === 'mong' && this.g === 2) p.y -= 8 + 4 * S(t * 1.6);
    if (this.act) ACT[this.act.n][1](this.act.t / ACT[this.act.n][0], p);
    if (this.leg) p.leg = this.leg;
    if (this.id === 'mumu' && this.act?.n === 'special') p.yaw += ease(Math.max(0, Math.min(1, (this.act.t / 4 - 0.28) / 0.66))) * PI * 8;
    p.B = frame(rot(p.yaw, p.pitch, p.roll));
    return p;
  }

  draw() {
    const c = this.c, W = this.W, H = this.H; c.setTransform(this.d, 0, 0, this.d, 0, 0);
    if (this.shakeT) c.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
    this.scene();
    const x0 = this.pos.x * W, y = this.pos.y * H, unit = Math.min(H * this.pos.h, W * 0.62) / 200;
    if (this.egg) this.drawEgg(x0, y, unit * 1.05);
    else if (this.id && !this.hid) {
      const p = this.pose(), k = unit * [0.84, 0.94, 1][this.g], x = x0 + (p.run || 0) * W * 0.3;
      const sh = Math.max(0.4, 1 + p.y / 160);
      c.fillStyle = 'rgba(40,30,90,.22)'; c.beginPath(); c.ellipse(x, y + 3, 74 * k * sh, 13 * k * sh, 0, 0, 7); c.fill();
      if (p.power > 0.05) { const g = c.createRadialGradient(x, y + (p.y - 100) * k, 10, x, y + (p.y - 100) * k, 190 * k); g.addColorStop(0, `rgba(255,255,230,${0.75 * p.power})`); g.addColorStop(1, 'rgba(255,255,230,0)'); c.fillStyle = g; c.fillRect(x - 200 * k, y + (p.y - 300) * k, 400 * k, 400 * k); }
      c.save(); c.translate(x, y + p.y * k); c.scale(k * p.sx * (2 - p.sy), k * p.sy * p.sx); PETS[this.id].draw(this.rig, p, this.g); this.rig.flush(); c.restore();
      const kk = (q) => ({ x: x + q[0] * k, y: y + (p.y + q[1]) * k });
      if (p.headAt) { const [f, v, r] = p.headAt, a = [f.m[0] * v[0] + f.m[1] * v[1] + f.m[2] * v[2] + f.t[0], f.m[3] * v[0] + f.m[4] * v[1] + f.m[5] * v[2] + f.t[1]]; this.head = { ...kk(a), r: r * k }; }
      this.mouth = p.mouthAt ? kk(p.mouthAt) : this.head; this.spots = (p.spots || []).map(([n, a, b, r]) => ({ n, ...kk([a, b]), r: Math.max(r * k, 20) })); this.box = { x, y: y - 88 * k, r: 98 * k }; this.unit = k;
    }
    for (const f of this.foam) { const b = this.box, fx = b.x + f.x * b.r, fy = b.y + f.y * b.r; const g = c.createRadialGradient(fx - f.s * 0.3, fy - f.s * 0.4, 1, fx, fy, f.s); g.addColorStop(0, '#fff'); g.addColorStop(0.5, light(f.col, 0.5)); g.addColorStop(1, f.col); c.globalAlpha = 0.88; c.fillStyle = g; c.beginPath(); c.arc(fx, fy, f.s, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (this.night > 0.02) { c.fillStyle = `rgba(20,18,70,${0.42 * this.night})`; c.fillRect(-10, -10, W + 20, H + 20); }
    this.drawParts();
    if (this.white) { c.fillStyle = `rgba(255,255,255,${Math.min(0.9, this.white)})`; c.fillRect(-10, -10, W + 20, H + 20); }
  }

  // 배경: 캐릭터를 돌리면 먼 산과 가까운 언덕이 다르게 움직인다
  scene() {
    const c = this.c, W = this.W, H = this.H, P = PETS[this.id || (this.egg && this.egg.id) || 'mong'], n = this.night, sky = P.sky.map((s, i) => mix(s, P.night[i], +n.toFixed(2))), hill = P.hill.map((s) => mix(s, '#1a1d55', +(n * 0.65).toFixed(2)));
    const gy = Math.min(H * 0.98, this.pos.y * H), par = S(this.uy) * 26 + S(this.t * 0.15) * 6;
    const g = c.createLinearGradient(0, 0, 0, gy); sky.forEach((s, i) => g.addColorStop(i / 2, s)); c.fillStyle = g; c.fillRect(-10, -10, W + 20, H + 20);
    if (n > 0.05 || this.id === 'bolt' || this.id === 'star' || P.stars) { for (let i = 0; i < 46; i++) { const sx = (i * 137.5) % W, sy = ((i * 71.3) % 100) / 100 * gy * 0.62; c.globalAlpha = (0.35 + 0.4 * S(this.t * 2 + i)) * (this.id === 'bolt' || this.id === 'star' || P.stars ? 0.6 + n * 0.4 : n); if (c.globalAlpha > 0.02) { c.fillStyle = '#fff'; c.save(); c.translate(sx - par * 0.1, sy); star(c, 2.5 + (i % 4), 0.4, 4); c.fill(); c.restore(); } } c.globalAlpha = 1; }
    if (n > 0.05) { c.globalAlpha = n; c.fillStyle = '#fff3bf'; c.beginPath(); c.arc(W * 0.82, H * 0.2, 34, 0, 7); c.fill(); c.fillStyle = sky[0]; c.beginPath(); c.arc(W * 0.82 - 15, H * 0.2 - 8, 29, 0, 7); c.fill(); c.globalAlpha = 1; }
    // 큰 무지개
    const R = Math.min(W * 0.62, gy * 0.92), bw = R * 0.034; c.globalAlpha = 0.5 * (1 - n * 0.7); c.lineWidth = bw + 0.6; RB.forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.arc(W / 2 - par * 0.35, gy + 10, R - i * bw, PI, 0); c.stroke(); }); c.globalAlpha = 1;
    // 구름
    c.fillStyle = '#fff'; c.globalAlpha = 0.8 - n * 0.55;
    this.clouds(par).forEach(({ x: q, y: w, z }) => { c.beginPath(); [[0, 0, 1], [1, -0.4, 1.2], [2.1, 0, 0.95], [1, 0.25, 0.9]].forEach(([a, b, r]) => { c.moveTo(q + a * z + r * z, w + b * z); c.arc(q + a * z, w + b * z, r * z, 0, 7); }); c.fill(); }); c.globalAlpha = 1;
    [[0.17, 0.008, 0.6, 1.2], [0.095, 0.011, 1, 3], [-0.035, 0.005, 1.7, 0]].forEach(([up, f, k, ph], i) => {
      const y0 = gy - H * up; c.fillStyle = hill[i]; c.beginPath(); c.moveTo(-10, H + 10);
      for (let x = -10; x <= W + 20; x += 20) c.lineTo(x, y0 + (i === 2 ? -H * 0.075 : 0) + S((x + par * k) * f + ph) * H * (i === 2 ? 0.008 : 0.035) - (i === 2 ? 0 : 0)); c.lineTo(W + 20, H + 10); c.fill();
    });
    // 꽃
    this.flowers(gy, par).forEach(({ x: fx, y: fy, r }, i) => { c.fillStyle = mix(RB[i % 7], '#1a1d55', +(n * 0.5).toFixed(2)); for (let j = 0; j < 5; j++) { const a = j * 1.257 + S(this.t + i) * 0.2; c.beginPath(); c.arc(fx + Math.cos(a) * r, fy + S(a) * r, r * 0.75, 0, 7); c.fill(); } c.fillStyle = '#fff3bf'; c.beginPath(); c.arc(fx, fy, r * 0.6, 0, 7); c.fill(); });
  }

  drawEgg(x, y, k) {
    const c = this.c, E = this.egg, [a, b] = PETS[E.id].egg, wob = (E.wob = (E.wob || 0) * 0.94), an = S(this.t * 26) * wob * 0.2 + S(this.t * 1.6) * 0.03;
    c.fillStyle = 'rgba(40,30,90,.22)'; c.beginPath(); c.ellipse(x, y + 3, 56 * k, 12 * k, 0, 0, 7); c.fill();
    c.save(); c.translate(x, y); c.rotate(an); c.scale(k, k);
    const shell = () => { c.beginPath(); c.moveTo(0, -150); c.bezierCurveTo(48, -150, 66, -86, 62, -52); c.bezierCurveTo(58, -14, 30, 0, 0, 0); c.bezierCurveTo(-30, 0, -58, -14, -62, -52); c.bezierCurveTo(-66, -86, -48, -150, 0, -150); };
    shell(); c.lineWidth = 5; c.strokeStyle = dark(b, 0.4); c.stroke(); c.save(); c.clip();
    c.fillStyle = a; c.fillRect(-80, -160, 160, 170); const sh = S(this.uy + this.t * 0.5) * 22;
    RB.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 6.4; c.beginPath(); for (let q = -80; q <= 80; q += 8) c.lineTo(q, -92 + i * 6.2 + S((q + sh) * 0.09) * 7); c.stroke(); });
    c.fillStyle = b; [[-30, -122], [22, -126], [38, -28], [-34, -26], [2, -20]].forEach(([q, w], i) => { c.save(); c.translate(q + sh * 0.6, w); c.scale(1 - Math.min(0.5, Math.abs(q + sh * 0.6) / 110), 1); if (E.id === 'bolt') boltShape(c, 1.2); else if (E.id === 'star') star(c, 11); else if (PETS[E.id].mark) { c.font = '25px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.beginPath(); c.fillText(PETS[E.id].mark + '\uFE0E', 0, 0); } else { c.beginPath(); c.arc(-6, 0, 7, 0, 7); c.arc(3, -4, 8, 0, 7); c.arc(10, 1, 6, 0, 7); } c.fill(); c.restore(); });
    const g = c.createRadialGradient(-20, -100, 6, 0, -70, 92); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,30,110,.3)'); c.fillStyle = g; c.fillRect(-80, -160, 160, 170);
    if (E.crack) { c.strokeStyle = '#4b3570'; c.lineWidth = 3.4; c.lineJoin = 'round'; const z = [[0, -84], [12, -70], [-8, -58], [16, -44], [-2, -34], [-24, -76], [-34, -60], [-52, -66], [30, -80], [44, -62], [62, -70]]; c.beginPath(); c.moveTo(-6, -104); for (let i = 0; i < Math.min(5, E.crack * 1.2); i++) c.lineTo(...z[i]); if (E.crack > 3) { c.moveTo(...z[0]); c.lineTo(...z[5]); c.lineTo(...z[6]); c.lineTo(...z[7]); } if (E.crack > 4) { c.moveTo(...z[1]); c.lineTo(...z[8]); c.lineTo(...z[9]); c.lineTo(...z[10]); } c.stroke(); }
    c.restore(); c.restore(); this.box = { x, y: y - 76 * k, r: 84 * k }; this.head = null; this.mouth = { x, y: y - 80 * k };
  }

  drawParts() {
    const c = this.c;
    for (const q of this.parts) {
      if (q.wait) continue; const u = q.t / q.life; c.save(); c.globalAlpha = q.kind === 'fly' ? 1 : Math.min(1, (1 - u) * 2.4); c.fillStyle = q.col; c.translate(q.x, q.y); c.rotate(q.r);
      const s = q.s;
      if (q.kind === 'splat') { const k = s * Math.min(1, 0.4 + u * 6); c.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * PI * 2, R = k * (0.86 + 0.13 * S(a * 6 + s) + 0.07 * S(a * 4 + 1)); c.lineTo(Math.cos(a) * R, S(a) * R); } c.fill(); for (const [a, d, z] of [[0.6, 1.5, 0.2], [2.5, 1.35, 0.15], [4.4, 1.55, 0.24]]) { c.beginPath(); c.arc(Math.cos(a) * k * d, S(a) * k * d, k * z, 0, 7); c.fill(); } } else if (q.kind === 'star') { star(c, s); c.fill(); c.fillStyle = '#ffffffaa'; star(c, s * 0.45); c.fill(); } else if (q.kind === 'heart') { c.rotate(-q.r); c.beginPath(); c.moveTo(0, s * 0.8); c.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.6, -s * 1.1, 0, -s * 0.35); c.bezierCurveTo(s * 0.6, -s * 1.1, s * 1.4, -s * 0.2, 0, s * 0.8); c.fill(); } else if (q.kind === 'conf') c.fillRect(-s / 2, -s / 4, s, s / 2); else if (q.kind === 'dot') { c.beginPath(); c.arc(0, 0, s * (1 - u * 0.5), 0, 7); c.fill(); } else if (q.kind === 'drop') { c.rotate(-q.r); c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * 0.8, s * 0.2, 0, s * 0.7); c.quadraticCurveTo(-s * 0.8, s * 0.2, 0, -s); c.fill(); } else if (q.kind === 'leaf') { c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * 0.75, 0, 0, s); c.quadraticCurveTo(-s * 0.75, 0, 0, -s); c.fill(); c.strokeStyle = '#ffffffcc'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -s * 0.7); c.lineTo(0, s * 1.2); c.stroke(); } else if (q.kind === 'flower') { for (let j = 0; j < 5; j++) { const a = j * 1.257; c.beginPath(); c.arc(Math.cos(a) * s * 0.6, S(a) * s * 0.6, s * 0.46, 0, 7); c.fill(); } c.fillStyle = '#fff3bf'; c.beginPath(); c.arc(0, 0, s * 0.36, 0, 7); c.fill(); } else if (q.kind === 'paw') { const z = Math.min(1, q.t * 9); c.scale(2 - z, 2 - z); c.beginPath(); c.ellipse(0, s * 0.25, s * 0.55, s * 0.45, 0, 0, 7); c.fill(); [[-0.62, -0.2], [-0.24, -0.58], [0.24, -0.58], [0.62, -0.2]].forEach(([x, y]) => { c.beginPath(); c.arc(x * s, y * s, s * 0.2, 0, 7); c.fill(); }); } else if (q.kind === 'beam') { c.globalAlpha *= 0.55; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, -s * 0.07); c.lineTo(s, s * 0.07); c.fill(); } else if (q.kind === 'text' || q.kind === 'fly') { c.rotate(-q.r); c.font = `${s}px Jua, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (q.kind === 'fly' && !q.plain) { c.lineWidth = 5; c.strokeStyle = '#fff'; c.lineJoin = 'round'; } c.fillText(q.text, 0, 0); } else if (q.kind === 'bolt') { c.rotate(-q.r); c.lineJoin = c.lineCap = 'round'; [[13, q.col], [5, '#fff']].forEach(([w, col]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); q.pts.forEach((v) => c.lineTo(v[0], v[1])); c.stroke(); }); }
      c.restore();
    }
  }
}
