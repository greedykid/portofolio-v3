import { clamp, fitCanvas, hash, isStill } from './math.ts';

export interface WallSpot {
  x: number;
  y: number;
  color: string;
  group: number;
  /** kunjungan yang sedang berlangsung, digambar sebagai bulatan */
  mine: boolean;
}

interface Square extends WallSpot {
  size: number;
  alpha: number;
  from: [number, number, number, string];
  to: [number, number, number, string];
  delay: number;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const TIME = 520;

/** Dinding kotak: tiap kotak berpindah sendiri ke letak barunya saat susunannya diganti. */
export function createStatWall(canvas: HTMLCanvasElement) {
  let all: Square[] = [];
  let side = 22;
  let start = 0;
  let waiting = false;
  let lit = -1;
  let raf = 0;
  let seen = true;

  const frame = (now: number) => {
    raf = 0;
    const still = isStill();
    const { x: c, w, h } = fitCanvas(canvas);
    const dpr = canvas.width / w || 1;
    const snap = (v: number) => Math.round(v * dpr) / dpr;
    let busy = waiting && !still;
    c.clearRect(0, 0, w, h);
    all = all.filter((q) => q.to[2] || q.size);
    all.forEach((q, i) => {
      const p = still ? 1 : clamp((now - start - q.delay) / TIME);
      const e = ease(p);
      if (p < 1) busy = true;
      q.x = q.from[0] + (q.to[0] - q.from[0]) * e;
      q.y = q.from[1] + (q.to[1] - q.from[1]) * e;
      q.size = q.from[2] + (q.to[2] - q.from[2]) * e;
      q.color = p > 0.5 ? q.to[3] : q.from[3];
      if (!q.size) return;
      const a = lit < 0 || lit === q.group ? 1 : 0.18;
      if (!still && Math.abs(a - q.alpha) > 0.01) {
        q.alpha += (a - q.alpha) * 0.2;
        busy = true;
      } else q.alpha = a;
      c.globalAlpha = waiting && !still ? 0.25 + 0.75 * hash(i, Math.floor(now / 170 + hash(i, 3) * 6)) : q.alpha;
      const z = side * q.size;
      const inset = (side - z) / 2;
      const x0 = snap(q.x + inset);
      const y0 = snap(q.y + inset);
      const z1 = snap(q.x + inset + z) - x0;
      if (q.mine && p > 0.5) {
        if (!still) busy = true;
        c.fillStyle = '#0f0f11';
        c.beginPath();
        c.arc(x0 + z1 / 2, y0 + z1 / 2, (z1 / 2) * (still ? 1 : 0.82 + 0.18 * Math.cos(now / 420)), 0, 7);
        c.fill();
      } else {
        c.fillStyle = q.color;
        c.fillRect(x0, y0, z1, z1);
      }
    });
    if (busy) run();
  };
  const run = () => {
    if (seen) raf ||= requestAnimationFrame(frame);
  };
  // tidak menggambar selama dindingnya di luar layar
  const watch = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    run();
  });
  watch.observe(canvas);

  return {
    /** `jump` langsung menaruh kotaknya tanpa gerak, misalnya saat ukuran layar berubah */
    place(spots: WallSpot[], size: number, o: { wait: boolean; jump: boolean }) {
      side = size;
      waiting = o.wait;
      const n = Math.max(spots.length, all.length);
      const bottom = Math.max(0, ...spots.map((s) => s.y));
      let reach = bottom;
      for (let i = 0; i < n; i++) {
        const s = spots[i];
        const q = (all[i] ??= { ...s, y: s.y - 40, size: 0, alpha: 1, delay: 0, from: [0, 0, 0, ''], to: [0, 0, 0, ''] });
        reach = Math.max(reach, q.y);
        q.to = s ? [s.x, s.y, 1, s.color] : [q.x, q.y, 0, q.color];
        q.from = o.jump ? q.to : [q.x, q.y, q.size, q.color];
        if (s) {
          q.group = s.group;
          q.mine = s.mine;
        }
        q.delay = hash(i, spots.length) * 260 + (i / n) * 260;
      }
      canvas.style.height = `${reach + size + 3}px`;
      start = performance.now();
      run();
    },
    light(group: number) {
      lit = group;
      run();
    },
    stop() {
      watch.disconnect();
      cancelAnimationFrame(raf);
    },
  };
}
