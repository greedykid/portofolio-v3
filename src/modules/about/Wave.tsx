'use client';

import { useEffect, useRef } from 'react';
import { PAL, clamp, fitCanvas, hash, isStill } from '@/motion/math';

const CALM = [...PAL.filter((p) => p !== '#05b843'), '#f4f3ee'];

/** Gelombang piksel yang condong ke kursor dan ikut warna keahlian yang dipilih. */
export default function Wave({ color }: { color: string | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const want = useRef(color);
  want.current = color;

  useEffect(() => {
    const c = ref.current!;
    const ptr = { x: -1e4, y: -1e4 };
    let shown: string | null = null;
    let mixAt = -1e4;
    let from: string[] = CALM;
    let to: string[] = CALM;
    let raf = 0;

    const draw = (t: number) => {
      const { x, w: W, h: H } = fitCanvas(c);
      if (want.current !== shown) {
        shown = want.current;
        from = to;
        mixAt = t;
        to = shown ? [shown, shown, shown, '#f4f3ee', PAL[0], PAL[1]] : CALM;
      }
      const S = W < 700 ? 9 : 12;
      const r = c.getBoundingClientRect();
      const mx = ptr.x - r.left;
      const my = ptr.y - r.top;
      const mix = clamp((t - mixAt) / 700);
      const n = H / S;
      const k = t * 0.00022;
      x.clearRect(0, 0, W, H);
      for (let i = 0; i * S < W; i++) {
        const u = (i * S) / Math.max(W, 900);
        let m = n * (0.47 + 0.15 * Math.sin(u * 6.2 + k * 2) + 0.07 * Math.sin(u * 13 - k * 3.1) + 0.03 * Math.sin(u * 23 + k * 5));
        const g = Math.exp(-(((i * S - mx) / 130) ** 2));
        if (my > 0 && my < H) m += (my / S - m) * g * 0.45;
        const sg = 2.9 + 0.9 * Math.sin(u * 9 + k * 4) + g * 1.6;
        for (let j = Math.max(0, Math.floor(m - sg * 3.2)); j < Math.min(n, m + sg * 3.2); j++) {
          const d = (j - m) / sg;
          const I = Math.exp(-d * d);
          const ph = Math.floor(t / 420 + hash(i, j) * 9);
          if (I < hash(i * 3 + ph, j * 5) * 0.92 + 0.02) continue;
          const s = S * (0.3 + 0.58 * I);
          const pal = hash(j, i) < mix ? to : from;
          x.fillStyle = pal[Math.floor(hash(i + ph, j + 40) * pal.length)];
          x.fillRect(i * S + (S - s) / 2, j * S + (S - s) / 2, s, s);
        }
      }
    };
    const ac = new AbortController();
    const o = { signal: ac.signal, passive: true } as const;
    if (isStill()) {
      draw(4000);
      window.addEventListener('resize', () => draw(4000), o);
      return () => ac.abort();
    }
    const frame = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(frame);
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    seen.observe(c);
    window.addEventListener('pointermove', (e) => {
      ptr.x = e.clientX;
      ptr.y = e.clientY;
    }, o);
    return () => {
      ac.abort();
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}
