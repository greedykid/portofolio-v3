'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { PAL, clamp, isStill } from '@/motion/math';

const N = 14;

/** Deret kotak pengganti scrollbar. Hanya jalan pintas, jadi disembunyikan dari pembaca layar. */
export default function ScrollMarker({ scroller }: { scroller: RefObject<HTMLDivElement> }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = scroller.current!;
    const b = ref.current!;
    const d = [...b.children] as HTMLElement[];
    let at = -1;
    let idle = 0;
    let drag = false;
    const room = () => s.scrollHeight - s.clientHeight;
    const upd = () => {
      b.hidden = room() < 24;
      const n = b.hidden ? 0 : Math.round(clamp(s.scrollTop / room()) * (N - 1));
      if (n === at) return;
      at = n;
      b.style.setProperty('--c', PAL[n % PAL.length]);
      d.forEach((e, i) => (e.className = i === n ? 'sh-on' : i < n ? 'sh-past' : ''));
    };
    const to = (y: number, glide: boolean) => {
      const a = d[0].getBoundingClientRect();
      const z = d[N - 1].getBoundingClientRect();
      const v = clamp((y - a.top - a.height / 2) / (z.top - a.top));
      s.scrollTo({ top: v * room(), behavior: glide && !isStill() ? 'smooth' : 'instant' });
    };
    const ac = new AbortController();
    const o = { signal: ac.signal, passive: true } as const;
    s.addEventListener('scroll', () => {
      upd();
      b.classList.add('sh-moving');
      clearTimeout(idle);
      idle = window.setTimeout(() => b.classList.remove('sh-moving'), 900);
    }, o);
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault();
      drag = true;
      b.setPointerCapture(e.pointerId);
      to(e.clientY, true);
    }, { signal: ac.signal });
    b.addEventListener('pointermove', (e) => drag && to(e.clientY, false), o);
    for (const n of ['pointerup', 'pointercancel'] as const) b.addEventListener(n, () => (drag = false), o);
    b.addEventListener('wheel', (e) => s.scrollBy(0, e.deltaY), o);
    const ro = new ResizeObserver(upd);
    ro.observe(s);
    if (s.firstElementChild) ro.observe(s.firstElementChild);
    upd();
    return () => {
      ac.abort();
      ro.disconnect();
      clearTimeout(idle);
    };
  }, [scroller]);

  return (
    <div ref={ref} className="sh-bar" aria-hidden="true" hidden>
      {Array.from({ length: N }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}
