'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/common/context/LanguageContext';
import { clamp, isStill } from '@/motion/math';
import { nextOrder } from '@/motion/shuffle';

const GAP = 8;
const STEP = 16;
const soft = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);
type Pose = [x: number, y: number, turn: number, sx: number, sy: number];
type Style = (q: number, a: number, b: number, n: number) => Pose;

// tiap gaya: (kemajuan, dari, ke, nomor bentuk) menjadi posisi dalam slot, tinggi, putaran, dan ukuran
const STYLES: Style[] = [
  (q, a, b) => {
    const e = soft(q);
    return [a + (b - a) * e, (b > a ? -1 : 1) * Math.sin(e * Math.PI) * (6 + 3 * Math.abs(b - a)), 0, 1, 1];
  },
  (q, a, b) => {
    const e = soft(q);
    const h = Math.sin(e * Math.PI);
    const x = a + (b - a) * e;
    return [x + (1.5 - x) * h * 0.85, (a - 1.5) * h * 7, 0, 1, 1];
  },
  (q, a, b, n) => {
    const e = soft(clamp((q - n * 0.11) / 0.67));
    return [a + (b - a) * e, -Math.sin(e * Math.PI) * 15, (b > a ? 1 : -1) * 360 * e, 1, 1];
  },
  (q, a, b, n) => {
    const v = soft(clamp(q / 0.4)) - soft(clamp((q - 0.6) / 0.4));
    return [a + (b - a) * soft(clamp((q - 0.2) / 0.6)), (n % 2 ? 1 : -1) * v * 12, 0, 1, 1];
  },
  (q, a, b) => {
    const e = soft(q);
    const h = Math.sin(e * Math.PI);
    const m = Math.abs(b - a);
    return [a + (b - a) * e, (b > a ? -1 : 1) * h * 4, 0, 1 + h * 0.28 * m, 1 - h * 0.13 * m];
  },
];

export default function Logo() {
  const ref = useRef<HTMLAnchorElement>(null);
  const once = useRef<() => void>(() => {});
  const pathname = usePathname();
  const { locale } = useLanguage();

  useEffect(() => {
    const g = ref.current!;
    const el = [...g.children] as HTMLElement[];
    let pos = [0, 1, 2, 3];
    let spread = 0;
    let on = false;
    let busy = false;
    let dead = false;
    let last = -1;
    let timer = 0;

    const run = (to: number[], end: number, f: Style, ms: number) => {
      busy = true;
      const from = spread;
      const anims = el.map((c, k) => {
        const frames = Array.from({ length: 37 }, (_, i) => {
          const q = i / 36;
          const [x, y, turn, sx, sy] = f(q, pos[k], to[k], k);
          const e = from + (end - from) * soft(q);
          return { transform: `translate(${(x * (STEP + GAP * e) - k * STEP).toFixed(2)}px,${y.toFixed(2)}px) rotate(${turn.toFixed(1)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})` };
        });
        c.style.transform = `translate(${to[k] * (STEP + GAP * end) - k * STEP}px,0px)`;
        return c.animate(frames, { duration: ms });
      });
      pos = to;
      spread = end;
      Promise.all(anims.map((a) => a.finished)).then(
        () => {
          busy = false;
          if (dead) return;
          if (on) timer = window.setTimeout(move, 140);
          else if (spread) close();
        },
        () => (busy = false)
      );
    };
    const close = () => run([...pos], 0, (_q, a) => [a, 0, 0, 1, 1], 420);
    const move = () => {
      clearTimeout(timer);
      if (dead || busy || isStill()) return;
      if (!on && spread) return close();
      let m = last;
      while (m === last) m = Math.floor(Math.random() * STYLES.length);
      last = m;
      run(nextOrder(pos), on ? 1 : 0, STYLES[m], 980);
    };
    once.current = () => !on && move();
    const start = () => {
      on = true;
      move();
    };
    const stop = () => {
      on = false;
      clearTimeout(timer);
      if (!busy && spread) close();
    };
    const ac = new AbortController();
    const o = { signal: ac.signal };
    g.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && start(), o);
    g.addEventListener('pointerleave', stop, o);
    g.addEventListener('focus', () => g.matches(':focus-visible') && start(), o);
    g.addEventListener('blur', stop, o);
    return () => {
      dead = true;
      clearTimeout(timer);
      ac.abort();
    };
  }, []);

  useEffect(() => once.current(), [pathname]);

  return (
    <Link ref={ref} href="/" className="sh-logo" aria-label={locale === 'id' ? 'Rizki Arbiansyah, beranda' : 'Rizki Arbiansyah, home'}>
      <i className="sh-s0" />
      <i className="sh-s1" />
      <i className="sh-s2" />
      <i className="sh-s3" />
    </Link>
  );
}
