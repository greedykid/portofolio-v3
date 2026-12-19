import { clamp } from './math.ts';

const SWIRL = 7;
const FADE = 0.46;

export type Flow = ReturnType<typeof createFlow>;

/** Zat warna yang terbawa cairan di atas kisi kotak. Tidak menyentuh DOM. */
export function createFlow() {
  let fc = 0;
  let fr = 0;
  let live = false;
  let [field, vu, vv, pr, dv, t0, t1, t2]: Float32Array[] = Array.from({ length: 8 }, () => new Float32Array(0));

  const carry = (a: Float32Array, out: Float32Array, dt: number, keep: number) => {
    for (let j = 1; j < fr - 1; j++)
      for (let i = 1; i < fc - 1; i++) {
        const q = j * fc + i;
        const x = clamp(i - vu[q] * dt, 0, fc - 1.01);
        const y = clamp(j - vv[q] * dt, 0, fr - 1.01);
        const a0 = x | 0;
        const b0 = y | 0;
        const f = x - a0;
        const g = y - b0;
        const k = b0 * fc + a0;
        out[q] = ((a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + fc] * (1 - f) + a[k + fc + 1] * f) * g) * keep;
      }
  };

  return {
    get live() {
      return live;
    },
    get cols() {
      return fc;
    },
    get rows() {
      return fr;
    },
    at: (i: number, j: number) => (i < 0 || j < 0 || i >= fc || j >= fr ? 0 : field[j * fc + i]),
    resize(cols: number, rows: number) {
      if (cols === fc && rows === fr) return;
      fc = cols;
      fr = rows;
      [field, vu, vv, pr, dv, t0, t1, t2] = Array.from({ length: 8 }, () => new Float32Array(fc * fr));
      live = false;
    },
    /** Posisi dan kecepatan dalam satuan kotak. */
    stamp(cx: number, cy: number, rad = 3.6, pow = 1, vx = 0, vy = 0) {
      const R = Math.ceil(rad);
      for (let j = Math.max(1, Math.floor(cy) - R); j <= Math.min(fr - 2, cy + R); j++)
        for (let i = Math.max(1, Math.floor(cx) - R); i <= Math.min(fc - 2, cx + R); i++) {
          const d = Math.hypot(i - cx, j - cy) / rad;
          if (d >= 1) continue;
          const q = j * fc + i;
          const g = 1 - d * d;
          const v = pow * Math.min(1, g * 1.5);
          if (v > field[q]) field[q] = v;
          vu[q] += (vx - vu[q]) * g * 0.6;
          vv[q] += (vy - vv[q]) * g * 0.6;
          live = true;
        }
    },
    step(dt: number) {
      if (!live) return;
      carry(vu, t0, dt, Math.exp(-dt / 1.1));
      carry(vv, t1, dt, Math.exp(-dt / 1.1));
      carry(field, t2, dt, Math.exp(-dt / FADE));
      [vu, t0] = [t0, vu];
      [vv, t1] = [t1, vv];
      [field, t2] = [t2, field];
      // pusaran kecil diperkuat supaya jejaknya menggulung, tidak cuma melebar
      for (let j = 1; j < fr - 1; j++)
        for (let i = 1; i < fc - 1; i++) {
          const q = j * fc + i;
          t0[q] = (vv[q + 1] - vv[q - 1] - vu[q + fc] + vu[q - fc]) * 0.5;
        }
      for (let j = 2; j < fr - 2; j++)
        for (let i = 2; i < fc - 2; i++) {
          const q = j * fc + i;
          const w = t0[q];
          if (w < 0.05 && w > -0.05) continue;
          const a = Math.abs(t0[q + 1]) - Math.abs(t0[q - 1]);
          const b = Math.abs(t0[q + fc]) - Math.abs(t0[q - fc]);
          const m = (SWIRL * dt * w) / (Math.hypot(a, b) + 0.01);
          vu[q] += b * m;
          vv[q] -= a * m;
        }
      for (let j = 1; j < fr - 1; j++)
        for (let i = 1; i < fc - 1; i++) {
          const q = j * fc + i;
          dv[q] = (vu[q + 1] - vu[q - 1] + vv[q + fc] - vv[q - fc]) * 0.5;
          pr[q] *= 0.8;
        }
      for (let n = 0; n < 14; n++)
        for (let j = 1; j < fr - 1; j++)
          for (let i = 1; i < fc - 1; i++) {
            const q = j * fc + i;
            pr[q] = (pr[q - 1] + pr[q + 1] + pr[q - fc] + pr[q + fc] - dv[q]) * 0.25;
          }
      let top = 0;
      for (let j = 1; j < fr - 1; j++)
        for (let i = 1; i < fc - 1; i++) {
          const q = j * fc + i;
          vu[q] -= (pr[q + 1] - pr[q - 1]) * 0.5;
          vv[q] -= (pr[q + fc] - pr[q - fc]) * 0.5;
          if (field[q] > top) top = field[q];
        }
      if (top < 0.016) {
        live = false;
        for (const a of [field, vu, vv, pr]) a.fill(0);
      }
    },
  };
}
