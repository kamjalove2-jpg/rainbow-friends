// 2D 캔버스 위에서 부위마다 3차원 위치를 계산해 그리는 작은 엔진.
// x 오른쪽, y 아래, z 앞(보는 사람 쪽). 단위는 캐릭터 좌표(전체 키 약 200), 땅이 y=0.
export const RAINBOW = ['#ff5a5f', '#ff9f43', '#ffd93b', '#4cd07d', '#3fb6ff', '#5b6cf0', '#b36bff'];
const PERSP = 900;

const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const cache = new Map();
export function mix(a, b, t) {
  const k = a + b + t.toFixed(2);
  let v = cache.get(k);
  if (!v) {
    const A = hex(a), B = hex(b);
    v = '#' + A.map((x, i) => Math.round(x + (B[i] - x) * t).toString(16).padStart(2, '0')).join('');
    if (cache.size > 4000) cache.clear();
    cache.set(k, v);
  }
  return v;
}
export const light = (c, t = 0.45) => mix(c, '#ffffff', t);
export const dark = (c, t = 0.35) => mix(c, '#2b1b4d', t);

// ---- 3차원 좌표계 ----
const mul = (a, b) => {
  const o = new Array(9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
  return o;
};
export function rot(yaw = 0, pitch = 0, roll = 0) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  return mul(mul([cr, -sr, 0, sr, cr, 0, 0, 0, 1], [1, 0, 0, 0, cp, -sp, 0, sp, cp]), [cy, 0, sy, 0, 1, 0, -sy, 0, cy]);
}
export const frame = (m, t = [0, 0, 0]) => ({ m, t });
export const dir = (f, p) => [
  f.m[0] * p[0] + f.m[1] * p[1] + f.m[2] * p[2],
  f.m[3] * p[0] + f.m[4] * p[1] + f.m[5] * p[2],
  f.m[6] * p[0] + f.m[7] * p[1] + f.m[8] * p[2]];
export const pt = (f, p) => { const d = dir(f, p); return [d[0] + f.t[0], d[1] + f.t[1], d[2] + f.t[2]]; };
// 부모 좌표계 안에서 pivot을 중심으로 도는 자식 좌표계
export function child(f, m, pivot) {
  const a = pt(f, pivot), nm = mul(f.m, m), g = { m: nm, t: [0, 0, 0] }, b = dir(g, pivot);
  g.t = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  return g;
}
export const proj = (v) => { const s = PERSP / (PERSP - v[2]); return [v[0] * s, v[1] * s, s]; };

export class Rig {
  constructor(ctx) { this.c = ctx; this.q = []; this.lw = 2.6; }
  add(z, draw) { const p = { z, draw, kids: [] }; this.q.push(p); return p; }
  flush() {
    this.q.sort((a, b) => a.z - b.z);
    for (const p of this.q) { p.draw(); for (const k of p.kids) k(); }
    this.q.length = 0;
  }

  // 회전한 타원체의 화면 윤곽(정확한 타원)
  ell(f, p, r) {
    const v = pt(f, p), s = proj(v), m = f.m;
    const X = [m[0] * r[0], m[1] * r[1], m[2] * r[2]], Y = [m[3] * r[0], m[4] * r[1], m[5] * r[2]];
    const a = X[0] ** 2 + X[1] ** 2 + X[2] ** 2, d = Y[0] ** 2 + Y[1] ** 2 + Y[2] ** 2, b = X[0] * Y[0] + X[1] * Y[1] + X[2] * Y[2];
    const tr = (a + d) / 2, q = Math.sqrt(((a - d) / 2) ** 2 + b * b);
    return { x: s[0], y: s[1], z: v[2], a: Math.sqrt(tr + q) * s[2], b: Math.sqrt(Math.max(0.01, tr - q)) * s[2], th: 0.5 * Math.atan2(2 * b, a - d) };
  }
  oval(e, grow = 0) { this.c.beginPath(); this.c.ellipse(e.x, e.y, e.a + grow, e.b + grow, e.th, 0, 7); }
  shade(e, col) {
    const R = Math.max(e.a, e.b), g = this.c.createRadialGradient(e.x - R * 0.35, e.y - R * 0.45, R * 0.08, e.x, e.y, R * 1.08);
    g.addColorStop(0, light(col, 0.6)); g.addColorStop(0.45, col); g.addColorStop(1, dark(col, 0.24));
    return g;
  }

  ball(f, p, r, col, o = {}) {
    if (typeof r === 'number') r = [r, r, r];
    const e = this.ell(f, p, r), c = this.c;
    const part = this.add(e.z + (o.bias || 0), () => {
      this.oval(e, this.lw * 0.5); c.fillStyle = o.line || dark(col, 0.45); c.fill();
      this.oval(e, -this.lw * 0.5); c.fillStyle = this.shade(e, col); c.fill();
      if (o.gloss) {
        c.globalAlpha = o.gloss; c.fillStyle = '#fff';
        c.beginPath(); c.ellipse(e.x - e.a * 0.4, e.y - e.b * 0.52, e.a * 0.2, e.b * 0.11, -0.6, 0, 7); c.fill(); c.globalAlpha = 1;
      }
    });
    part.f = f; part.p = p; part.r = r; part.e = e;
    return part;
  }

  // 뭉게뭉게 한 덩어리로 보이는 공들
  blob(f, balls, col, o = {}) {
    const es = balls.map(([p, r]) => this.ell(f, p, typeof r === 'number' ? [r, r, r] : r)).sort((a, b) => a.z - b.z), c = this.c;
    return this.add(o.z ?? es.reduce((s, e) => s + e.z, 0) / es.length, () => {
      c.fillStyle = o.line || dark(col, 0.4);
      es.forEach((e) => { this.oval(e, this.lw * 0.6); c.fill(); });
      es.forEach((e) => {
        const g = c.createLinearGradient(0, e.y - e.b, 0, e.y + e.b);
        g.addColorStop(0, light(col, 0.7)); g.addColorStop(0.55, col); g.addColorStop(1, o.low || dark(col, 0.1));
        this.oval(e, -this.lw * 0.6); c.fillStyle = g; c.fill();
      });
    });
  }

  // 굵기가 변하는 원기둥(다리, 귀, 뿔)
  limb(f, a, b, r0, r1, col, o = {}) {
    const A = pt(f, a), B = pt(f, b), pa = proj(A), pb = proj(B), c = this.c;
    r0 *= pa[2]; r1 *= pb[2];
    return this.add((A[2] + B[2]) / 2 + (o.bias || 0), () => {
      const an = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]), L = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
      const shape = (g) => {
        const R0 = Math.max(0.3, r0 + g), R1 = Math.max(0.3, r1 + g);
        c.beginPath();
        if (L <= Math.abs(R0 - R1) + 0.01) { const big = R0 > R1; c.arc(big ? pa[0] : pb[0], big ? pa[1] : pb[1], Math.max(R0, R1), 0, 7); return; }
        const k = Math.acos((R0 - R1) / L);
        c.arc(pa[0], pa[1], R0, an + k, an - k + Math.PI * 2); c.arc(pb[0], pb[1], R1, an - k, an + k); c.closePath();
      };
      c.fillStyle = o.line || dark(col, 0.45); shape(this.lw * 0.5); c.fill();
      const nx = -Math.sin(an), ny = Math.cos(an), s = nx + ny > 0 ? -1 : 1, w = Math.max(r0, r1);
      const g = c.createLinearGradient(pa[0] + nx * w * s, pa[1] + ny * w * s, pa[0] - nx * w * s, pa[1] - ny * w * s);
      g.addColorStop(0, light(col, 0.4)); g.addColorStop(0.5, col); g.addColorStop(1, dark(col, 0.2));
      c.fillStyle = g; shape(-this.lw * 0.5); c.fill();
    });
  }

  // 여러 색 띠로 된 리본(꼬리, 갈기, 목도리). width(t)는 0~1 위치의 반폭
  ribbon(f, pts, width, cols, o = {}) {
    const P = smooth(pts, o.seg || 7).map((p) => { const v = pt(f, p), q = proj(v); return [q[0], q[1], v[2], q[2]]; });
    const n = P.length, c = this.c, N = [];
    for (let i = 0; i < n; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      N.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l]);
    }
    // 화면에서 방향이 뒤집히는 곳을 부드럽게
    for (let i = 1; i < n; i++) if (N[i][0] * N[i - 1][0] + N[i][1] * N[i - 1][1] < -0.2) N[i] = [-N[i][0], -N[i][1]];
    const at = (i, k, g = 0) => { const w = (width(i / (n - 1)) + g) * P[i][3] * k; return [P[i][0] + N[i][0] * w, P[i][1] + N[i][1] * w]; };
    const poly = (k0, k1, g = 0) => {
      c.beginPath();
      for (let i = 0; i < n; i++) c.lineTo(...at(i, k0, g));
      for (let i = n - 1; i >= 0; i--) c.lineTo(...at(i, k1, g));
      c.closePath();
    };
    return this.add(o.z ?? P.reduce((s, p) => s + p[2], 0) / n + (o.bias || 0), () => {
      c.lineJoin = 'round';
      c.fillStyle = c.strokeStyle = o.line || '#6a4a8c'; c.lineWidth = this.lw * 1.5;
      poly(-1, 1); c.fill(); c.stroke();
      const m = cols.length;
      cols.forEach((col, i) => { c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 0.6; poly(-1 + (2 * i) / m, -1 + (2 * (i + 1)) / m); c.fill(); c.stroke(); });
      c.globalAlpha = 0.35; c.fillStyle = '#fff'; poly(-0.78, -0.55); c.fill(); c.globalAlpha = 1;
    });
  }

  // 몸을 두르는 띠: 앞쪽 절반만 보임
  ring(f, cy, rx, rz, hgt, cols, o = {}) {
    const c = this.c, m = cols.length;
    const line = (y) => {
      const a = [];
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * Math.PI * 2, n = dir(f, [Math.sin(t) / rx, 0, Math.cos(t) / rz]);
        a.push({ q: proj(pt(f, [Math.sin(t) * rx, y + Math.cos(t) * (o.sag ?? 8), Math.cos(t) * rz])), v: n[2] > 0 });
      }
      let s = a.findIndex((p, i) => p.v && !a[(i + 47) % 48].v); if (s < 0) s = 0;
      const out = [];
      for (let i = 0; i < 48; i++) { const p = a[(s + i) % 48]; if (!p.v) break; out.push(p.q); }
      return out;
    };
    const L = []; for (let i = 0; i <= m; i++) L.push(line(cy - hgt / 2 + (hgt * i) / m));
    const band = (A, B) => { c.beginPath(); A.forEach((p) => c.lineTo(p[0], p[1])); [...B].reverse().forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); };
    return this.add(o.z ?? 40, () => {
      c.lineJoin = 'round'; c.strokeStyle = o.line || '#6a4a8c'; c.lineWidth = this.lw * 1.6; band(L[0], L[m]); c.stroke();
      cols.forEach((col, i) => { c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 0.6; band(L[i], L[i + 1]); c.fill(); c.stroke(); });
    });
  }

  // 평평한 조각(깃털, 별)
  plate(f, pts, col, o = {}) {
    const V = pts.map((p) => pt(f, p)), P = V.map(proj), c = this.c;
    return this.add(V.reduce((s, v) => s + v[2], 0) / V.length + (o.bias || 0), () => {
      c.beginPath();
      if (o.curve) {
        const n = P.length, mid = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2];
        c.moveTo(...mid(0)); for (let i = 1; i <= n; i++) c.quadraticCurveTo(P[i % n][0], P[i % n][1], ...mid(i));
      } else P.forEach((p) => c.lineTo(p[0], p[1]));
      c.closePath(); c.lineJoin = 'round';
      c.strokeStyle = o.line || dark(col, 0.4); c.lineWidth = this.lw; c.stroke();
      const g = c.createLinearGradient(P[0][0], P[0][1], P[P.length >> 1][0], P[P.length >> 1][1]);
      g.addColorStop(0, col); g.addColorStop(1, o.to || light(col, 0.5)); c.fillStyle = g; c.fill();
    });
  }

  // 공 표면에 붙는 그림(눈, 입, 무늬). 옆으로 돌면 자연스럽게 눌리고 뒤로 가면 사라짐
  decal(part, lon, lat, draw, lift = 1.0) {
    const { f, p, r } = part, cl = Math.cos(lat), d = [Math.sin(lon) * cl, -Math.sin(lat), Math.cos(lon) * cl];
    let n = [d[0] / r[0], d[1] / r[1], d[2] / r[2]]; const nl = Math.hypot(...n); n = n.map((x) => x / nl);
    const N = dir(f, n); if (N[2] < 0.06) return;
    const hl = Math.hypot(n[0], n[2]) || 1, u = [n[2] / hl, 0, -n[0] / hl];
    const v = [n[1] * u[2], n[2] * u[0] - n[0] * u[2], -n[1] * u[0]];
    const s = v[1] < 0 ? -1 : 1, U = dir(f, u), W = dir(f, v.map((x) => x * s));
    const q = proj(pt(f, [p[0] + d[0] * r[0] * lift, p[1] + d[1] * r[1] * lift, p[2] + d[2] * r[2] * lift])), c = this.c;
    part.kids.push(() => { c.save(); c.transform(U[0] * q[2], U[1] * q[2], W[0] * q[2], W[1] * q[2], q[0], q[1]); if (N[2] < 0.25) c.globalAlpha *= N[2] / 0.25; draw(c); c.restore(); });
    return q;
  }
}

// Catmull-Rom 곡선
function smooth(p, seg) {
  const out = [], n = p.length;
  for (let i = 0; i < n - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n - 1, i + 2)];
    for (let j = 0; j < seg; j++) {
      const t = j / seg, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
    }
  }
  out.push(p[n - 1]);
  return out;
}

export function star(c, r, inner = 0.48, n = 5) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, k = i % 2 ? r * inner : r; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); }
  c.closePath();
}
export function boltShape(c, s) {
  c.beginPath(); [[2, -10], [-7, 2], [-1, 2], [-3, 10], [7, -3], [1, -3], [5, -10]].forEach(([x, y]) => c.lineTo(x * s, y * s)); c.closePath();
}
