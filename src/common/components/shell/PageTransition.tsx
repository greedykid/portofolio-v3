'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useLanguage } from '@/common/context/LanguageContext';
import { pageInfo } from '@/common/constant/nav';
import { clamp, fitCanvas, isStill } from '@/motion/math';
import { WIPE, paintWipe, wipeClock } from '@/motion/wipe';

/** Paling lama menunggu halaman tujuan. Setelah itu layar dibuka apa pun yang terjadi. */
const GIVE_UP = 8000;

/** Alamat tujuan kalau klik ini memang pindah halaman di dalam situs, selain itu null. */
function internalTarget(e: MouseEvent): URL | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return null;
  // tautan yang mengatur sendiri kapan dan bagaimana pindah halaman
  if (a.dataset.own !== undefined) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return null;
  if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) || url.pathname.startsWith('/api/')) return null;
  return url;
}

export default function PageTransition({ onCovered }: { onCovered: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useLanguage();
  const canvas = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const live = useRef({ pathname, locale, onCovered, router });
  live.current = { pathname, locale, onCovered, router };

  useEffect(() => {
    let raf = 0;
    let next: URL | null = null;
    let busy = false;

    const play = (url: URL, ox: number, oy: number) => {
      busy = true;
      const info = pageInfo(url.pathname);
      const title = info.title[live.current.locale === 'id' ? 0 : 1];
      const box = label.current!;
      const row = document.createElement('div');
      row.style.fontSize = `min(26vw,34vh,${(150 / Math.max(1, title.length)).toFixed(1)}vw)`;
      const ls = [...title, info.no].map((c, i, all) => {
        const s = document.createElement('span');
        s.textContent = c;
        if (i === all.length - 1) {
          const em = document.createElement('em');
          em.append(s);
          row.append(em);
        } else row.append(s);
        return s;
      });
      box.replaceChildren(row);
      box.style.color = info.fg;
      box.classList.add('sh-on');

      const t0 = performance.now();
      let pushed = false;
      let from = '';
      let ready = false;
      let shift = 0;
      let dest = url;
      const frame = (now: number) => {
        const real = Math.max(0, now - t0);
        // sekali sampai tetap sampai, walau pengunjung langsung menekan Back atau tautan lain
        ready ||= pushed && (live.current.pathname !== from || from === dest.pathname);
        let q = wipeClock(real - shift, ready || real > GIVE_UP);
        // selama menunggu, waktu dibekukan supaya pembukaannya tetap mulus
        if (!ready && real <= GIVE_UP) shift = Math.max(shift, real - WIPE.HOLD);
        q = Math.max(0, q);
        if (!pushed && q >= WIPE.MID) {
          pushed = true;
          from = live.current.pathname;
          if (next) dest = next;
          next = null;
          live.current.onCovered();
          live.current.router.push(dest.pathname + dest.search + dest.hash);
        }
        const { x, w, h } = fitCanvas(canvas.current!);
        if (q >= WIPE.END) {
          x.clearRect(0, 0, w, h);
          box.classList.remove('sh-on');
          busy = false;
          const again = next as URL | null;
          next = null;
          if (again && again.pathname !== location.pathname) play(again, innerWidth / 2, innerHeight / 2);
          return;
        }
        ls.forEach((e, i) => {
          const a = 1 - (1 - clamp((q - 250 - i * 22) / 420)) ** 4;
          const b = clamp((q - WIPE.OPEN + 170 - i * 12) / 300) ** 2;
          e.style.transform = `translateY(${(1 - a - b) * (i === ls.length - 1 ? 700 : 115)}%)`;
        });
        paintWipe(x, w, h, q, ox, oy, info.bg);
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };

    // window + capture: berjalan sebelum next/link, dan next/link berhenti sendiri kalau sudah dicegah
    const click = (e: MouseEvent) => {
      const url = internalTarget(e);
      if (!url || isStill()) return;
      e.preventDefault();
      live.current.router.prefetch(url.pathname);
      if (busy) {
        next = url;
        return;
      }
      const r = (e.target as Element).getBoundingClientRect();
      // klik lewat keyboard tidak punya posisi, jadi pakai tengah tautannya
      play(url, e.detail ? e.clientX : r.x + r.width / 2, e.detail ? e.clientY : r.y + r.height / 2);
    };
    window.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('click', click, true);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} className="sh-mosaic" aria-hidden="true" />
      <div ref={label} className="sh-title" aria-hidden="true" />
    </>
  );
}
