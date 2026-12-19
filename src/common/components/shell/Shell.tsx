'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/common/context/LanguageContext';
import AnalyticsTracker from '@/common/components/elements/AnalyticsTracker';
import { mountTrail } from '@/motion/trail';
import { focusPage, mountFirstTab } from './focusPage';
import Header from './Header';
import Menu from './Menu';
import PageTransition from './PageTransition';
import ScrollMarker from './ScrollMarker';
import { ShellContext } from './ShellContext';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const isOpen = useRef(false);
  const saved = useRef(new Map<string, number>());
  const popped = useRef(false);
  const first = useRef(true);
  isOpen.current = open;

  useEffect(() => mountTrail(canvas.current!, page.current!, () => isOpen.current), []);

  useEffect(mountFirstTab, []);

  // layout effect: harus lepas sebelum Header mengembalikan fokus ke tombol Menu
  useIsoLayoutEffect(() => {
    page.current!.inert = open;
  }, [open]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // tombol Back dan Forward kembali ke posisi gulir terakhir, tautan biasa mulai dari atas
  useEffect(() => {
    const s = scroller.current!;
    const pop = () => (popped.current = true);
    const keep = () => saved.current.set(s.dataset.path!, s.scrollTop);
    window.addEventListener('popstate', pop);
    s.addEventListener('scroll', keep, { passive: true });
    return () => {
      window.removeEventListener('popstate', pop);
      s.removeEventListener('scroll', keep);
    };
  }, []);

  useIsoLayoutEffect(() => {
    const s = scroller.current!;
    const top = popped.current ? saved.current.get(pathname) ?? 0 : 0;
    const back = popped.current;
    popped.current = false;
    s.dataset.path = pathname;
    if (first.current) {
      first.current = false;
      // badan halaman tidak bisa digulir, jadi tanpa fokus di sini Space dan PageDown tidak jalan
      if (document.activeElement === document.body) focusPage();
      return;
    }
    setOpen(false);
    if (location.hash && !back) return;
    let raf = 0;
    // isi dari Firestore bisa telat muncul, jadi dicoba terus sampai pengunjung menggulir sendiri
    const until = performance.now() + (back ? 5000 : 600);
    const ac = new AbortController();
    for (const t of ['wheel', 'touchstart', 'pointerdown', 'keydown']) window.addEventListener(t, () => cancelAnimationFrame(raf), { signal: ac.signal, passive: true });
    const go = () => {
      s.scrollTop = top;
      if (Math.abs(s.scrollTop - top) > 1 && performance.now() < until) raf = requestAnimationFrame(go);
    };
    go();
    focusPage();
    return () => {
      ac.abort();
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // saat layar tertutup warna, menu ditutup tanpa animasi supaya tidak terlihat bergeser lagi
  const onCovered = useCallback(() => {
    if (!isOpen.current) return;
    const root = document.documentElement;
    root.classList.add('sh-cut');
    setOpen(false);
    setTimeout(() => root.classList.remove('sh-cut'), 60);
  }, []);

  const value = useMemo(() => ({ open, setOpen }), [open]);

  return (
    <ShellContext.Provider value={value}>
      <AnalyticsTracker />
      <div className={`sh-root${open ? ' sh-open' : ''}`}>
        <Menu />
        <div ref={page} className="sh-page">
          <Header />
          <canvas ref={canvas} className="sh-trail" aria-hidden="true" />
          <div ref={scroller} id="scroll" className="sh-scroll" tabIndex={-1}>
            <main className="sh-main">
              {children}
            </main>
          </div>
          <ScrollMarker scroller={scroller} />
        </div>
      </div>
      <PageTransition onCovered={onCovered} />
    </ShellContext.Provider>
  );
}
