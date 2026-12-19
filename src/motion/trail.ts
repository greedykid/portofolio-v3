import { PAL, clamp, fitCanvas, hash, isStill } from './math.ts';
import { createFlow } from './flow.ts';
import { createFlicker } from './flicker.ts';

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (i: number, j: number) => (4 * B4[(j & 3) * 4 + (i & 3)] + B4[((j >> 2) & 3) * 4 + ((i >> 2) & 3)] / 4 + 0.5) / 64;

// warna tiap kotak tetap, dan tidak pernah sama dengan kotak di dekatnya
const TN = 66;
const TONE = new Uint8Array(TN * TN);
for (let j = 0; j < TN; j++)
  for (let i = 0; i < TN; i++) {
    const no = [[1, 0], [0, 1], [2, 0], [0, 2], [1, 1]].map(([a, b]) => (i >= a && j >= b ? TONE[(j - b) * TN + i - a] : -1));
    let n = Math.floor(hash(i, j) * 6);
    for (let g = 0; no.includes(n) && g < 6; g++) n = (n + 1) % 6;
    TONE[j * TN + i] = n;
  }

const flow = createFlow();
let CS = 11;
let wake = () => {};

/** Dipakai juga oleh komponen lain, misalnya saat kartu lanyard jatuh. Posisi dalam piksel layar. */
export const trail = {
  stamp(x: number, y: number, rad = 3.6, pow = 1, vx = 0, vy = 0) {
    flow.stamp(x / CS - 0.5, y / CS - 0.5, rad, pow, vx / CS, vy / CS);
    wake();
  },
  streak(x0: number, y0: number, x1: number, y1: number, rad = 3.6, pow = 1, vx = 0, vy = 0) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / CS));
    for (let i = 0; i <= n; i++) trail.stamp(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, rad, pow, vx, vy);
  },
};

export function mountTrail(canvas: HTMLCanvasElement, root: HTMLElement, blocked: () => boolean) {
  if (isStill()) return () => {};
  const dye = (x: number, y: number) => flow.at(Math.floor(x / CS), Math.floor(y / CS));
  const flicker = createFlicker(root, dye);
  const ptr = { x: 0, y: 0 };
  let head: { x: number; y: number } | null = null;
  let seen = false;
  let raf = 0;
  let last = 0;

  const size = () => {
    const { w, h } = fitCanvas(canvas);
    CS = w > 2300 ? Math.round(w / 210) : 11;
    flow.resize(Math.ceil(w / CS) + 1, Math.ceil(h / CS) + 1);
  };

  const frame = (t: number) => {
    const dt = Math.min(50, t - last || 16);
    last = t;
    const s = dt / 1000;
    let moving = false;
    if (head && seen) {
      // kepala jejak mengejar kursor, jadi sedikit tertinggal di belakangnya
      const k = 1 - Math.exp(-dt / 70);
      const nx = head.x + (ptr.x - head.x) * k;
      const ny = head.y + (ptr.y - head.y) * k;
      const vx = (nx - head.x) / s;
      const vy = (ny - head.y) / s;
      const sp = Math.hypot(vx, vy);
      moving = Math.hypot(ptr.x - nx, ptr.y - ny) > 0.5;
      if (sp > 60 && !blocked()) {
        const m = Math.min(1, 1300 / sp) * 0.9;
        trail.streak(head.x, head.y, nx, ny, 3.9, clamp(sp / 420, 0.25, 1), vx * m, vy * m);
        const a = Math.floor(nx / CS);
        const b = Math.floor(ny / CS);
        for (let j = b - 4; j <= b + 4; j++)
          for (let i = a - 4; i <= a + 4; i++) if (flow.at(i, j) > 0.4) flicker.touch((i + 0.5) * CS, (j + 0.5) * CS, t);
      }
      head = { x: nx, y: ny };
    }
    flow.step(Math.min(s, 0.034));
    const { x, w, h } = fitCanvas(canvas);
    x.clearRect(0, 0, w, h);
    const z = CS / 11;
    if (flow.live)
      for (let j = 0; j < flow.rows; j++)
        for (let i = 0; i < flow.cols; i++) {
          const v = flow.at(i, j);
          if (v < 0.016) continue;
          const g = v - bay(i, j);
          if (g <= 0) continue;
          const q = Math.min(1, 0.4 + g * 9) * (5.6 + 3 * Math.min(1, v * 1.3)) * z;
          x.fillStyle = PAL[TONE[(j % TN) * TN + (i % TN)]];
          x.fillRect(i * CS + (CS - q) / 2, j * CS + (CS - q) / 2, q, q);
        }
    const glowing = flicker.update(t, head?.x ?? -1, head?.y ?? -1);
    // berhenti total kalau tidak ada yang bergerak, supaya hemat baterai
    raf = moving || flow.live || glowing ? requestAnimationFrame(frame) : 0;
  };
  wake = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  const track = (x: number, y: number) => {
    if (!seen) head = { x, y };
    seen = true;
    ptr.x = x;
    ptr.y = y;
    wake();
  };
  const ac = new AbortController();
  const o = { passive: true, signal: ac.signal } as const;
  window.addEventListener('pointermove', (e) => track(e.clientX, e.clientY), o);
  window.addEventListener('touchstart', () => (seen = false), o);
  window.addEventListener('touchmove', (e) => track(e.touches[0].clientX, e.touches[0].clientY), o);
  document.documentElement.addEventListener('pointerleave', () => (seen = false), o);
  window.addEventListener('resize', size, o);
  size();
  return () => {
    ac.abort();
    cancelAnimationFrame(raf);
    raf = 0;
    wake = () => {};
    flicker.clear();
  };
}
