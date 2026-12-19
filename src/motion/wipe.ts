import { PAL, clamp, hash } from './math.ts';

export const WIPE = { MID: 700, HOLD: 780, OPEN: 820, END: 1480 } as const;

/** Waktu transisi. Berhenti saat layar tertutup penuh sampai halaman tujuan siap. */
export const wipeClock = (elapsed: number, ready: boolean) =>
  ready ? elapsed : Math.min(elapsed, WIPE.HOLD);

export function paintWipe(x: CanvasRenderingContext2D, W: number, H: number, q: number, ox: number, oy: number, bg: string) {
  const S = W < 700 ? 20 : 26;
  x.clearRect(0, 0, W, H);
  const R = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));
  const BW = Math.max(150, R * 0.24);
  const far = R * 1.12 + BW;
  const e1 = clamp(q / 600);
  const e2 = clamp((q - WIPE.OPEN) / (WIPE.END - WIPE.OPEN));
  const A = far * (1 - (1 - e1) ** 1.7);
  const O = e2 ? far * (e2 < 0.5 ? 2 * e2 * e2 : 1 - 2 * (1 - e2) ** 2) : -1;
  const fr = Math.floor(q / 90);
  for (let j = 0; j * S < H; j++)
    for (let i = 0; i * S < W; i++) {
      const dx = (i + 0.5) * S - ox;
      const dy = (j + 0.5) * S - oy;
      const g = Math.atan2(dy, dx);
      const d = Math.hypot(dx, dy) * (1 + 0.07 * Math.sin(g * 3 + q / 260) + 0.05 * Math.sin(g * 5 - q / 210));
      const r = hash(i, j);
      const l = (A - d) / BW - r * 0.45;
      if (l <= 0) continue;
      let z = 1;
      let hot = l < 0.5;
      if (hot) z = clamp(l / 0.22);
      if (O >= 0) {
        const o = (O - d) / BW - r * 0.45;
        if (o > 0.5) continue;
        if (o > 0) {
          hot = true;
          z = clamp((0.5 - o) / 0.25);
        } else if (o > -0.28) hot = true;
      }
      x.fillStyle = hot ? PAL[Math.floor(hash(i + fr * (r < 0.3 ? 1 : 0), j + 90) * 6)] : bg;
      if (z >= 1) x.fillRect(i * S, j * S, S + 0.5, S + 0.5);
      else x.fillRect(i * S + (S * (1 - z)) / 2, j * S + (S * (1 - z)) / 2, S * z, S * z);
    }
}
