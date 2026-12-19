'use client';

import { useEffect, useRef } from 'react';
import { TECH } from '@/common/constant/tech';
import { clamp, fitCanvas, hash, isStill } from '@/motion/math';

export interface Lit {
  at: number;
  /** titik awal isian, 0..1 dari ukuran petak */
  from: readonly [number, number];
}

const CELL = 13;

/** Kanvas yang mengisi petak tersorot dengan piksel warna mereknya, lalu mengosongkannya lagi. */
export default function LogoFill({ lit }: { lit: Lit }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const want = useRef(lit);
  const wake = useRef(() => {});

  useEffect(() => {
    const c = ref.current!;
    const tiles = [...c.parentElement!.querySelectorAll<HTMLElement>('.ab-logo')];
    const level = tiles.map(() => 0);
    const from = tiles.map(() => [0.2, 0.3] as readonly [number, number]);
    const still = isStill();
    let raf = 0;
    let last = 0;

    const frame = (now: number) => {
      const dt = last ? Math.min(40, now - last) : 16;
      last = now;
      const { x, w: W, h: H } = fitCanvas(c);
      const { at, from: start } = want.current;
      const dpr = c.width / W || 1;
      const snap = (v: number) => Math.round(v * dpr) / dpr;
      let busy = false;
      x.clearRect(0, 0, W, H);
      tiles.forEach((b, k) => {
        const to = k === at ? 1 : 0;
        if (to && !level[k]) from[k] = start;
        level[k] = still ? to : to ? Math.min(1, level[k] + dt / 520) : Math.max(0, level[k] - dt / 420);
        if (level[k] !== to) busy = true;
        if (!level[k]) return;
        const w = b.offsetWidth;
        const h = b.offsetHeight;
        const nx = Math.round(w / CELL);
        const S = w / nx;
        const ny = Math.ceil(h / S);
        x.save();
        x.beginPath();
        x.rect(b.offsetLeft, b.offsetTop, w, h);
        x.clip();
        x.fillStyle = TECH[k].color;
        for (let j = 0; j < ny; j++)
          for (let i = 0; i < nx; i++) {
            const d = Math.hypot((i + 0.5) / nx - from[k][0], ((j + 0.5) / ny - from[k][1]) * 0.7) / 1.25;
            const q = clamp((level[k] * 1.55 - d - hash(i + k * 9, j) * 0.35) / 0.2);
            if (!q) continue;
            const e = (S * (1 - q)) / 2;
            const x0 = snap(b.offsetLeft + i * S + e);
            const y0 = snap(b.offsetTop + j * S + e);
            x.globalAlpha = 0.15 + (1 - q) * 0.55;
            x.fillRect(x0, y0, snap(b.offsetLeft + (i + 1) * S - e) - x0, snap(b.offsetTop + (j + 1) * S - e) - y0);
          }
        x.restore();
      });
      raf = busy ? requestAnimationFrame(frame) : 0;
      if (!busy) last = 0;
    };
    wake.current = () => {
      raf ||= requestAnimationFrame(frame);
    };
    const size = new ResizeObserver(wake.current);
    size.observe(c);
    return () => {
      wake.current = () => {};
      size.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    want.current = lit;
    wake.current();
  }, [lit]);

  return <canvas ref={ref} aria-hidden="true" />;
}
