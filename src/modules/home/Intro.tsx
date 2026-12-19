'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/common/context/LanguageContext';
import { PAL, clamp, fitCanvas, hash } from '@/motion/math';

const PRINT = 1350;
const HOOK = 1900;
const PULL = 2180;
const RISE = 2400;
const END = 3300;
const C = 6;
const ease = (v: number, n = 3) => 1 - (1 - clamp(v)) ** n;

/**
 * Pembuka: kartu dicetak piksel demi piksel, tali turun mengait, lalu kartu ditarik ke atas
 * sambil membawa halaman masuk. Klik atau tombol apa saja melewatinya.
 */
export default function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { locale } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const cb = useRef({ onReveal, onDone });
  cb.current = { onReveal, onDone };

  useEffect(() => {
    const el = root.current!;
    const q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
    const html = document.documentElement;
    const page = document.querySelector<HTMLElement>('.sh-page')!;
    const pack = q<HTMLElement>('.hm-pk');
    const slot = q<HTMLElement>('.hm-pc');
    const strap = q<SVGElement>('.hm-ls');
    const glow = q<HTMLCanvasElement>('.hm-lc');
    const num = q<HTMLElement>('.hm-lp');
    const logo = [...el.querySelectorAll<HTMLElement>('.hm-lg i')];
    const face = document.querySelector('.hm-front')!.cloneNode(true) as HTMLElement;
    face.inert = true;
    slot.replaceChildren(face);
    const cover = document.createElement('canvas');
    cover.className = 'hm-cv';
    face.querySelector('.hm-ins')!.append(cover);

    let t0 = 0;
    let t = 0;
    let was = 0;
    let ready = false;
    let open = false;
    let raf = 0;
    const img = face.querySelector('img')!;
    Promise.all([img.decode().catch(() => 0), document.fonts.ready]).then(() => (ready = true));
    const late = setTimeout(() => (ready = true), 3000);
    html.dataset.intro = 'run';

    const reveal = () => {
      if (open) return;
      open = true;
      try {
        sessionStorage.setItem('intro', '1');
      } catch {
        // tanpa penyimpanan, pembuka muncul lagi di kunjungan berikutnya
      }
      page.style.transition = 'none';
      page.style.transform = 'translateY(104vh)';
      html.dataset.intro = 'reveal';
      cb.current.onReveal();
    };
    const clean = () => {
      page.style.transform = '';
      void page.offsetWidth;
      page.style.transition = '';
      delete html.dataset.intro;
    };
    const skip = () => {
      if (t < RISE) t = RISE;
    };

    const frame = (now: number) => {
      if (!t0) t0 = was = now;
      const dt = Math.min(50, now - was);
      was = now;
      // tunggu foto dan huruf siap sebelum cetakan selesai
      if (!(t + dt > PRINT * 0.86 + 250 && t < RISE && !ready)) t += dt;
      const w = innerWidth;
      const h = innerHeight;
      const k = Math.min(1.15, (h * 0.52) / 396, (w * 0.62) / 258);
      const u = clamp((t - 250) / PRINT);
      const line = u * 1.22 - 0.06;
      const S = w < 700 ? 9 : 12;
      num.textContent = String(Math.round(u * 100)).padStart(3, '0');
      logo.forEach((e, i) => {
        const v = Math.max(0, Math.sin(t / 150 - i * 0.75));
        e.style.transform = t < HOOK ? `translateY(${-7 * v * v}px)` : '';
      });
      // kartu: muncul, tersentak saat tali mengait, ambil ancang-ancang, lalu tertarik
      const hit = t - HOOK;
      const kick = hit > 0 ? Math.exp(-hit / 110) * Math.sin(hit / 38) : 0;
      const dip = Math.sin(clamp((t - PULL + 170) / 210) * Math.PI) * 16;
      const up = clamp((t - PULL) / 430) ** 3 * (h * 0.5 + 480 * k);
      const z0 = 0.86 + 0.14 * ease(t / 380);
      pack.style.transform = `translateY(${kick * 12 + dip - up}px) scale(${k}) rotate(${kick * 2.4}deg)`;
      slot.style.transform = `scale(${z0},${z0 * (1 + 0.05 * clamp((t - PULL) / 200))})`;
      slot.style.opacity = String(clamp(t / 160));
      strap.style.transform = `translateY(${-(1 - ease((t - HOOK + 330) / 330, 2)) * ((h / k) * 0.5 + 90)}px)`;
      strap.style.opacity = t > HOOK - 340 ? '1' : '0';
      // tutup putih yang terbuka per kotak, dengan pita piksel warna di garis cetak
      const { x, w: cw, h: ch } = fitCanvas(cover);
      x.clearRect(0, 0, cw, ch);
      if (u < 1)
        for (let j = 0; j * C < ch; j++)
          for (let i = 0; i * C < cw; i++) {
            const d = (line * ch) / C - j - hash(i, j) * 5;
            if (d > 7) continue;
            x.fillStyle = '#fff';
            if (d < 0) {
              x.fillRect(i * C, j * C, C + 0.3, C + 0.3);
              if ((i + j) % 4 === 0) {
                x.fillStyle = '#e9e8e2';
                x.fillRect(i * C + 2, j * C + 2, 2, 2);
              }
              continue;
            }
            x.fillStyle = PAL[Math.floor(hash(i + Math.floor(t / 70), j) * 6)];
            const z = d > 4 ? C * (1 - (d - 4) / 3) : C;
            x.fillRect(i * C + (C - z) / 2, j * C + (C - z) / 2, z + 0.2, z + 0.2);
          }
      // gelombang piksel di sepanjang garis cetak, memudar ke tepi layar
      const { x: y } = fitCanvas(glow);
      y.clearRect(0, 0, w, h);
      const on = clamp((t - 200) / 250) * (1 - clamp((t - PRINT - 200) / 260));
      if (on > 0) {
        const Y = h / 2 + (-198 + 26 + line * 361) * k;
        const half = 129 * k;
        for (let i = 0; i * S < w; i++) {
          const dx = Math.max(0, Math.abs((i + 0.5) * S - w / 2) - half + 6);
          const m = Y + Math.sin(i * 0.21 + t / 260) * S * 1.5 * clamp(dx / 160);
          const sg = S * (1.1 + dx / 170);
          for (let j = Math.max(0, Math.floor((m - sg * 2.4) / S)); j * S < Math.min(h, m + sg * 2.4); j++) {
            const v = ((j + 0.5) * S - m) / sg;
            const ph = Math.floor(t / 80 + hash(i, j) * 5);
            const I = on * Math.exp(-v * v) * Math.exp(-dx / (w * 0.17 + 40));
            if (I < hash(i * 3 + ph, j * 5) * 0.95 + 0.03) continue;
            const z = S * (0.35 + 0.5 * I);
            y.fillStyle = PAL[Math.floor(hash(i + ph, j + 40) * 6)];
            y.fillRect(i * S + (S - z) / 2, j * S + (S - z) / 2, z, z);
          }
        }
      }
      if (t >= RISE) {
        reveal();
        const e = clamp((t - RISE) / (END - RISE));
        const v = e < 0.36 ? (e / 0.36) ** 2 * 0.4575 : 1 - ((1 - e) / 0.64) ** 3 * 0.5425;
        page.style.transform = `translateY(${(1 - v) * 104}vh) rotate(${(1 - v) * -4}deg)`;
        if (t >= END) {
          clean();
          cb.current.onDone();
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    el.addEventListener('click', skip);
    window.addEventListener('keydown', skip);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(late);
      window.removeEventListener('keydown', skip);
      clean();
    };
  }, []);

  return createPortal(
    <div ref={root} className="hm-load" aria-hidden="true">
      <canvas className="hm-lc" />
      <div className="hm-lg">
        <i className="sh-s0" />
        <i className="sh-s1" />
        <i className="sh-s2" />
        <i className="sh-s3" />
      </div>
      <div className="hm-pk">
        <svg className="hm-ls" viewBox="-60 -760 120 800" width="120" height="800">
          <path d="M22-760H54L15-28H-10Z" fill="#0b27bd" />
          <path d="M27-760-6-28M49-760 11-28" stroke="#5069e0" strokeWidth="1.4" strokeDasharray="4 3" />
          <path d="M-54-760H-22L12-28H-16Z" fill="#1236ff" />
          <path d="M-49-760-12-28M-27-760 8-28" stroke="#9db0ff" strokeWidth="1.4" strokeDasharray="4 3" />
          <rect x="-19" y="-32" width="38" height="18" rx="3" fill="#1c1c20" />
          <path d="M-13-27H13" stroke="#ffffff40" />
          <rect x="-4" y="-14" width="8" height="9" fill="#b3b8c1" />
          <path d="M-3-2C-13 3-12 21 0 22 11 21 12 9 6 4" fill="none" stroke="#5f646e" strokeWidth="6.4" strokeLinecap="round" />
          <path d="M-3-2C-13 3-12 21 0 22 11 21 12 9 6 4" fill="none" stroke="#d5d8de" strokeWidth="5" strokeLinecap="round" />
          <circle cy="-4" r="6" fill="#d5d8de" stroke="#5f646e" strokeWidth=".7" />
        </svg>
        <div className="hm-pc" />
      </div>
      <p>{locale === 'id' ? '(Sebentar, kartunya lagi dicetak)' : '(One moment, printing the card)'}</p>
      <p className="hm-lp">000</p>
    </div>,
    document.body
  );
}
