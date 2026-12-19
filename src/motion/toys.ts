import { PAL, clamp } from './math.ts';

export type Pt = [x: number, y: number];

export interface Body {
  /** titik sudut dalam koordinat badan */
  l: Pt[];
  /** titik sudut dan normal sisi dalam koordinat layar */
  v: Pt[];
  n: Pt[];
  x: number;
  y: number;
  a: number;
  vx: number;
  vy: number;
  w: number;
  im: number;
  ii: number;
  r: number;
  color: string;
}

interface Contact {
  a: Body;
  b: Body;
  n: Pt;
  x: number;
  y: number;
  d: number;
  jn: number;
  jt: number;
  kn: number;
  kt: number;
  q: number;
}

const DT = 1 / 120;
const GRAVITY = 2300;

const arc = (cx: number, cy: number, r: number, a: number, b: number, n: number): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n;
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
  });

/** Lima bentuk dari logo, dalam kotak satuan. `size` relatif terhadap tinggi huruf besar. */
const SHAPES: { color: string; size: number; pts: Pt[] }[] = [
  { color: PAL[0], size: 0.36, pts: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  { color: PAL[3], size: 0.42, pts: [[0, 0], [1, 1], [0, 1]] },
  { color: PAL[4], size: 0.4, pts: arc(0.5, 0.5, 0.5, 0, (Math.PI * 2 * 23) / 24, 23) },
  { color: PAL[2], size: 0.38, pts: [...arc(0.5, 0.5, 0.5, -Math.PI, 0, 14), [1, 1], [0, 1]] },
  { color: PAL[5], size: 0.37, pts: [[0, 1], ...arc(0, 1, 1, -Math.PI / 2, 0, 12)] },
];

const ell = (cx: number, cy: number, rx: number, ry: number): Pt[] =>
  Array.from({ length: 18 }, (_, i) => [cx + rx * Math.cos((i * Math.PI) / 9), cy + ry * Math.sin((i * Math.PI) / 9)]);
const bar = (a: number, b: number, c: number, d: number, h: number): Pt[] => [[a, h], [b, h], [d, 0], [c, 0]];

/** Bentuk kasar tiap huruf besar, dalam satuan ukuran huruf dan dihitung ke atas dari garis dasar. */
const GLYPHS: Record<string, Pt[][]> = {
  W: [bar(0.02, 0.11, 0.21, 0.34, 0.71), bar(0.43, 0.56, 0.21, 0.34, 0.71), bar(0.43, 0.56, 0.64, 0.78, 0.71), bar(0.87, 0.97, 0.64, 0.78, 0.71)],
  e: [ell(0.285, 0.265, 0.245, 0.275)],
  b: [bar(0.06, 0.15, 0.06, 0.15, 0.71), ell(0.31, 0.265, 0.25, 0.275)],
  d: [bar(0.45, 0.54, 0.45, 0.54, 0.71), ell(0.29, 0.265, 0.25, 0.275)],
  v: [bar(0, 0.09, 0.21, 0.32, 0.53), bar(0.43, 0.53, 0.21, 0.32, 0.53)],
  '&': [ell(0.31, 0.57, 0.16, 0.17), ell(0.27, 0.23, 0.26, 0.24)],
  I: [bar(0.125, 0.35, -0.04, 0.17, 0.73)],
  T: [[[0.08, 0.73], [0.55, 0.73], [0.5, 0.52], [0.06, 0.52]], bar(0.22, 0.34, 0.05, 0.2, 0.6)],
};

/** Poligon lantai untuk satu huruf di posisi layar. `y` adalah garis dasarnya. */
export const letterFloor = (ch: string, x: number, y: number, size: number): Pt[][] =>
  (GLYPHS[ch] ?? []).map((g) => g.map(([a, b]): Pt => [x + a * size, y - b * size]));

const place = (b: Body) => {
  const c = Math.cos(b.a);
  const s = Math.sin(b.a);
  b.v = b.l.map(([x, y]) => [b.x + c * x - s * y, b.y + s * x + c * y]);
  b.n = b.v.map((p, i) => {
    const q = b.v[(i + 1) % b.v.length];
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const k = Math.hypot(dx, dy) || 1;
    return [dy / k, -dx / k];
  });
};

function makeBody(pts: Pt[], moving: boolean, color = ''): Body {
  let A = 0;
  let cx = 0;
  let cy = 0;
  let I = 0;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [a, b] = pts[i];
    const [c, d] = pts[(i + 1) % n];
    const k = a * d - b * c;
    A += k / 2;
    cx += ((a + c) * k) / 6;
    cy += ((b + d) * k) / 6;
  }
  cx /= A;
  cy /= A;
  const l = pts.map(([x, y]): Pt => [x - cx, y - cy]);
  for (let i = 0; i < n; i++) {
    const [a, b] = l[i];
    const [c, d] = l[(i + 1) % n];
    I += ((a * d - b * c) * (a * a + a * c + c * c + b * b + b * d + d * d)) / 12;
  }
  if (A < 0) {
    l.reverse();
    A = -A;
    I = -I;
  }
  const b: Body = {
    l, v: [], n: [], x: cx, y: cy, a: 0, vx: 0, vy: 0, w: 0,
    im: moving ? 1 / A : 0,
    ii: moving ? 1 / I : 0,
    r: Math.max(...l.map((q) => Math.hypot(q[0], q[1]))),
    color,
  };
  place(b);
  return b;
}

/** Sisi `a` yang paling memisahkan kedua badan. */
const separate = (a: Body, b: Body): [number, number] => {
  let m = -1e9;
  let e = 0;
  for (let i = 0; i < a.n.length; i++) {
    const n = a.n[i];
    const p = a.v[i];
    let d = 1e9;
    for (const q of b.v) d = Math.min(d, (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1]);
    if (d > m) {
      m = d;
      e = i;
      if (m > 0) break;
    }
  }
  return [m, e];
};

const collide = (a: Body, b: Body, out: Contact[]) => {
  if (Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r) return;
  const [s1, e1] = separate(a, b);
  if (s1 > 0) return;
  const [s2, e2] = separate(b, a);
  if (s2 > 0) return;
  const swap = s2 > s1 + 0.05;
  const R = swap ? b : a;
  const O = swap ? a : b;
  const e = swap ? e2 : e1;
  const n = R.n[e];
  let k = 0;
  let m = 1e9;
  O.n.forEach((q, i) => {
    const d = q[0] * n[0] + q[1] * n[1];
    if (d < m) {
      m = d;
      k = i;
    }
  });
  let c: Pt[] = [O.v[k], O.v[(k + 1) % O.v.length]];
  const p = R.v[e];
  const q = R.v[(e + 1) % R.v.length];
  const t: Pt = [-n[1], n[0]];
  const sides: [Pt, Pt][] = [[t, p], [[-t[0], -t[1]], q]];
  for (const [g, o] of sides) {
    if (c.length < 2) return;
    const d = c.map((u) => (u[0] - o[0]) * g[0] + (u[1] - o[1]) * g[1]);
    const z: Pt[] = [];
    if (d[0] >= 0) z.push(c[0]);
    if (d[1] >= 0) z.push(c[1]);
    if (d[0] * d[1] < 0) {
      const h = d[0] / (d[0] - d[1]);
      z.push([c[0][0] + h * (c[1][0] - c[0][0]), c[0][1] + h * (c[1][1] - c[0][1])]);
    }
    c = z;
  }
  for (const u of c) {
    const d = (u[0] - p[0]) * n[0] + (u[1] - p[1]) * n[1];
    if (d <= 0) out.push({ a: R, b: O, n, x: u[0], y: u[1], d: -d, jn: 0, jt: 0, kn: 0, kt: 0, q: 0 });
  }
};

const push = (b: Body, x: number, y: number, ix: number, iy: number) => {
  b.vx += ix * b.im;
  b.vy += iy * b.im;
  b.w += ((x - b.x) * iy - (y - b.y) * ix) * b.ii;
};

export interface ToysOptions {
  /** lebar bidang dan garis dasar huruf, dalam piksel */
  w: number;
  base: number;
  /** poligon huruf yang jadi lantai */
  letters: Pt[][];
  /** ukuran acuan bentuk */
  unit: number;
  count: number;
  /** daerah jatuh: mulai dan lebarnya, relatif terhadap lebar bidang */
  spread: [from: number, width: number];
  rnd?: () => number;
}

export type Toys = ReturnType<typeof createToys>;

/** Benda tegar cembung yang jatuh, bertumpuk, lalu tidur supaya tidak bergetar. Tidak menyentuh DOM. */
export function createToys({ w, base, letters, unit, count, spread, rnd = Math.random }: ToysOptions) {
  const floors = letters.map((p) => makeBody(p, false));
  const walls: Pt[][] = [
    [[-900, base], [w + 900, base], [w + 900, base + 400], [-900, base + 400]],
    [[-400, -3000], [0, -3000], [0, base], [-400, base]],
    [[w, -3000], [w + 400, -3000], [w + 400, base], [w, base]],
    [[-400, -3400], [w + 400, -3400], [w + 400, -3000], [-400, -3000]],
  ];
  for (const p of walls) floors.push(makeBody(p, false));

  let quiet = 0;
  let acc = 0;
  let awake = count > 0;
  let hold: { b: Body; x: number; y: number } | null = null;
  let aim: Pt = [0, 0];

  const bodies = SHAPES.map((s) => ({ s, k: rnd() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, count)
    .map(({ s }, q) => {
      const z = s.size * unit;
      const b = makeBody(s.pts.map(([x, y]): Pt => [x * z, y * z]), true, s.color);
      b.x = w * (spread[0] + (spread[1] * (q + 0.5)) / count) + (rnd() - 0.5) * z * 0.3;
      b.y = -z * (1 + q * 1.25 + rnd() * 0.4);
      b.a = rnd() * 6.28;
      b.w = (rnd() - 0.5) * 5;
      b.vx = (rnd() - 0.5) * 160;
      place(b);
      return b;
    });

  const wake = () => {
    awake = true;
    quiet = 0;
  };
  const heldPoint = (): Pt | null => {
    if (!hold) return null;
    const { b, x, y } = hold;
    const c = Math.cos(b.a);
    const s = Math.sin(b.a);
    return [b.x + c * x - s * y, b.y + s * x + c * y];
  };

  const tick = () => {
    for (const b of bodies) {
      b.vy += GRAVITY * DT;
      b.vx *= 0.9992;
      b.vy *= 0.9992;
      b.w *= 0.997;
    }
    if (hold) {
      const b = hold.b;
      const [x, y] = heldPoint()!;
      const rx = x - b.x;
      const ry = y - b.y;
      const k = 1 / (b.im + b.ii * (rx * rx + ry * ry));
      for (let i = 0; i < 2; i++)
        push(b, x, y, (clamp((aim[0] - x) * 16, -2600, 2600) - (b.vx - b.w * ry)) * k * 0.55, (clamp((aim[1] - y) * 16, -2600, 2600) - (b.vy + b.w * rx)) * k * 0.55);
      b.w *= 0.97;
    }
    const hits: Contact[] = [];
    for (let i = 0; i < bodies.length; i++) {
      for (const f of floors) collide(f, bodies[i], hits);
      for (let j = i + 1; j < bodies.length; j++) collide(bodies[i], bodies[j], hits);
    }
    for (const m of hits) {
      const { a, b, n } = m;
      const ax = m.x - a.x;
      const ay = m.y - a.y;
      const bx = m.x - b.x;
      const by = m.y - b.y;
      const cn1 = ax * n[1] - ay * n[0];
      const cn2 = bx * n[1] - by * n[0];
      const ct1 = ax * n[0] + ay * n[1];
      const ct2 = bx * n[0] + by * n[1];
      const v = (b.vx - b.w * by - a.vx + a.w * ay) * n[0] + (b.vy + b.w * bx - a.vy - a.w * ax) * n[1];
      m.kn = 1 / (a.im + b.im + a.ii * cn1 * cn1 + b.ii * cn2 * cn2);
      m.kt = 1 / (a.im + b.im + a.ii * ct1 * ct1 + b.ii * ct2 * ct2);
      m.q = Math.min(260, (0.16 / DT) * Math.max(0, m.d - 0.6)) + (v < -170 ? -v * 0.3 : 0);
    }
    for (let k = 0; k < 12; k++)
      for (const m of hits) {
        const { a, b, n } = m;
        const rv = () => [b.vx - b.w * (m.y - b.y) - a.vx + a.w * (m.y - a.y), b.vy + b.w * (m.x - b.x) - a.vy - a.w * (m.x - a.x)];
        let v = rv();
        let j = Math.max(0, m.jn + (m.q - v[0] * n[0] - v[1] * n[1]) * m.kn);
        let d = j - m.jn;
        m.jn = j;
        push(b, m.x, m.y, n[0] * d, n[1] * d);
        push(a, m.x, m.y, -n[0] * d, -n[1] * d);
        v = rv();
        const tx = -n[1];
        const ty = n[0];
        const max = 0.5 * m.jn;
        j = clamp(m.jt - (v[0] * tx + v[1] * ty) * m.kt, -max, max);
        d = j - m.jt;
        m.jt = j;
        push(b, m.x, m.y, tx * d, ty * d);
        push(a, m.x, m.y, -tx * d, -ty * d);
      }
    let top = 0;
    for (const b of bodies) {
      b.x += b.vx * DT;
      b.y += b.vy * DT;
      b.a += b.w * DT;
      place(b);
      top = Math.max(top, Math.hypot(b.vx, b.vy) + Math.abs(b.w) * b.r * 0.6);
    }
    quiet = !hold && top < 26 ? quiet + DT : 0;
    if (quiet > 0.35) {
      awake = false;
      for (const b of bodies) b.vx = b.vy = b.w = 0;
    }
  };

  return {
    bodies,
    get awake() {
      return awake;
    },
    heldPoint,
    step(ms: number) {
      if (!awake) return;
      acc = Math.min(acc + ms / 1000, 0.05);
      while (acc >= DT && awake) {
        tick();
        acc -= DT;
      }
    },
    /** Hitung sampai diam, untuk mode gerak dikurangi. */
    settle() {
      for (let i = 0; i < 1500 && awake; i++) tick();
    },
    grab(i: number, x: number, y: number) {
      const b = bodies[i];
      const c = Math.cos(b.a);
      const s = Math.sin(b.a);
      const dx = x - b.x;
      const dy = y - b.y;
      aim = [x, y];
      hold = { b, x: c * dx + s * dy, y: -s * dx + c * dy };
      wake();
    },
    move(x: number, y: number) {
      aim = [x, y];
    },
    release() {
      if (!hold) return;
      const b = hold.b;
      const v = Math.hypot(b.vx, b.vy);
      if (v > 2400) {
        b.vx *= 2400 / v;
        b.vy *= 2400 / v;
      }
      hold = null;
      wake();
    },
    /** Sapuan cepat kursor menyenggol bentuk yang dilewati. Kecepatan dalam piksel per detik. */
    sweep(x: number, y: number, vx: number, vy: number) {
      const fast = Math.hypot(vx, vy);
      if (hold || fast < 500) return false;
      let hit = false;
      for (const b of bodies)
        if (Math.hypot(x - b.x, y - b.y) < b.r * 0.8) {
          const k = Math.min(1, 900 / fast) * 0.16;
          b.vx += vx * k;
          b.vy += vy * k - 40;
          b.w += clamp((((x - b.x) * vy - (y - b.y) * vx) / (b.r * b.r)) * k * 0.6, -5, 5);
          wake();
          hit = true;
        }
      return hit;
    },
  };
}
