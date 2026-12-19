'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { clamp, isStill } from '@/motion/math';
import { CARD, SEGMENTS, STEP_MS, createLanyard, type Point } from '@/motion/lanyard';
import { trail } from '@/motion/trail';
import { useShell } from '@/common/components/shell/ShellContext';
import CardFaces from './CardFaces';

const COPIES = Array.from({ length: 5 }, (_, i) => i);

/** Kartu lanyard yang bisa ditarik dan dibalik. `live` menjatuhkan kartunya. */
export default function Lanyard({ live }: { live: boolean }) {
  const rig = useRef<SVGSVGElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const flip = useRef<HTMLDivElement>(null);
  const turnRef = useRef<() => void>(() => {});
  const [flipped, setFlipped] = useState(false);
  const { open } = useShell();
  const menuOpen = useRef(open);
  menuOpen.current = open;

  useEffect(() => {
    if (!live) return;
    const still = isStill();
    const l = createLanyard();
    const el = card.current!;
    const svg = rig.current!;
    // disimpan karena ref sudah kosong saat satu frame terakhir jalan setelah halaman dilepas
    const faces = flip.current!;
    const all = (s: string) => [...svg.querySelectorAll<SVGElement>(s)];
    const mid = svg.querySelector<SVGPathElement>('#hm-mid')!;
    const front = all('.hm-f');
    const back = all('.hm-b');
    const widths = [0, 1, 2, 3].map((i) => all(`.hm-r${i}`));
    const text = svg.querySelector('text')!;
    const path = svg.querySelector('textPath')!;
    const clip = svg.querySelector('#hm-clip')!;
    let W = 0;
    let H = 0;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let moved = 0;
    let down: { x: number; y: number } | null = null;
    let rays: { x: number; y: number; l: number; t: number; p: number }[] = [];

    const size = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      l.resize(W, H);
    };

    const curve = (f: (q: Point, u: number) => { x: number; y: number }) => {
      const p = l.rope.map((q, i) => f(q, i / SEGMENTS));
      let d = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
      for (let i = 1; i < SEGMENTS; i++) {
        const e = i === SEGMENTS - 1 ? p[SEGMENTS] : { x: (p[i].x + p[i + 1].x) / 2, y: (p[i].y + p[i + 1].y) / 2 };
        d += `Q${p[i].x.toFixed(1)} ${p[i].y.toFixed(1)} ${e.x.toFixed(1)} ${e.y.toFixed(1)}`;
      }
      return d;
    };

    const paint = () => {
      const S = l.scale;
      const e = l.rope[SEGMENTS];
      const a = Math.atan2(l.card.x - e.x, l.card.y - e.y);
      const rot = (-a * 180) / Math.PI;
      const spread = l.small ? 13 : 34;
      const w = 27 * Math.max(0.6, Math.min(1.1, S));
      const d1 = curve((q, u) => ({ x: q.x - spread * (1 - u) ** 1.4, y: q.y }));
      const d2 = curve((q, u) => ({ x: q.x + spread * (1 - u) ** 1.4, y: q.y }));
      mid.setAttribute('d', d1);
      path.setAttribute('startOffset', String(mid.getTotalLength() - 36 * S));
      for (const p of front) p.setAttribute('d', d1);
      for (const p of back) p.setAttribute('d', d2);
      [w + 1.6, w, w - 4, w - 6].forEach((v, i) => widths[i].forEach((p) => p.setAttribute('stroke-width', String(v))));
      text.setAttribute('font-size', String(w * 0.5));
      clip.setAttribute('transform', `translate(${e.x} ${e.y})rotate(${rot})scale(${S})`);
      const o = 20 * S;
      el.style.transform = `translate(${e.x + Math.sin(a) * o}px,${e.y + Math.cos(a) * o}px) rotate(${rot}deg) scale(${S})`;
      faces.style.transform = `rotateY(${l.turn}deg)`;
      el.style.setProperty('--g', clamp((Math.abs(rot) - 2) * 2.2 + Math.abs(l.turn - (l.flipped ? 180 : 0)) * 1.6, 0, 100) + '%');
    };

    const frame = (t: number) => {
      const dt = Math.min(50, t - last || 16);
      last = t;
      acc += dt;
      while (acc >= STEP_MS) {
        l.step();
        acc -= STEP_MS;
      }
      paint();
      if (l.time < 1500) trail.stamp(l.card.x, l.card.y + CARD.h * l.scale * 0.5, 2.6, 0.9);
      // garis warna yang melesat naik saat kartu jatuh
      rays = rays.filter((r) => {
        if (l.time < r.t) return true;
        const at = (v: number) => [r.x + v * W * 0.15 * r.l, r.y - v * H * 0.34 * r.l] as const;
        const from = at(r.p);
        r.p = Math.min(1, (l.time - r.t) / 480);
        const to = at(r.p);
        trail.streak(...from, ...to, 2.4, 0.85, ((to[0] - from[0]) / dt) * 250, ((to[1] - from[1]) / dt) * 250);
        return r.p < 1;
      });
      raf = requestAnimationFrame(frame);
    };

    const turn = () => {
      l.flip();
      setFlipped(l.flipped);
      if (still) {
        l.settle();
        paint();
        return;
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const S = l.scale;
        trail.streak(l.card.x + c * 120 * S, l.card.y + s * 170 * S, l.card.x + c * 230 * S, l.card.y + s * 270 * S, 1.6, 0.8, c * 260, s * 260);
      }
    };
    turnRef.current = turn;

    size();
    if (still) {
      l.settle();
      paint();
    } else {
      l.drop();
      rays = Array.from({ length: W < 700 ? 4 : 8 }, (_, i) => ({
        x: W * (0.02 + i * 0.085 + Math.random() * 0.03),
        y: H * (0.62 + Math.random() * 0.1),
        l: 0.5 + Math.random() * 0.6,
        t: i * 70,
        p: 0,
      }));
      raf = requestAnimationFrame(frame);
    }
    el.style.visibility = svg.style.visibility = 'visible';

    const ac = new AbortController();
    const o = { signal: ac.signal };
    el.addEventListener('pointerdown', (e) => {
      if (e.button || (e.target as Element).closest('a')) return;
      down = { x: e.clientX, y: e.clientY };
      moved = 0;
      if (!still) l.grab(e.clientX, e.clientY);
      el.setPointerCapture(e.pointerId);
    }, o);
    el.addEventListener('pointermove', (e) => {
      if (!down) return;
      moved = Math.max(moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
      l.move(e.clientX, e.clientY);
    }, o);
    el.addEventListener('pointerup', () => {
      const tap = down && moved < 6;
      down = null;
      l.release();
      if (tap) turn();
    }, o);
    el.addEventListener('pointercancel', () => {
      down = null;
      l.release();
    }, o);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && l.flipped && !menuOpen.current) turn();
    }, o);
    window.addEventListener('resize', () => {
      size();
      if (still) {
        l.settle();
        paint();
      }
    }, o);
    return () => {
      ac.abort();
      cancelAnimationFrame(raf);
    };
  }, [live]);

  const onFlip = useCallback(() => {
    turnRef.current();
    // tombol yang tadi ditekan kini ada di sisi belakang, jadi fokusnya dipindah
    setTimeout(() => card.current?.querySelector<HTMLElement>('.hm-face:not([inert]) .hm-flipbtn')?.focus(), 50);
  }, []);

  return (
    <>
      <svg ref={rig} className="hm-rig" aria-hidden="true">
        <defs>
          <path id="hm-mid" />
          <linearGradient id="hm-met" x2="1">
            <stop stopColor="#7d828c" />
            <stop offset=".35" stopColor="#f4f5f7" />
            <stop offset=".6" stopColor="#b3b8c1" />
            <stop offset="1" stopColor="#6d727c" />
          </linearGradient>
          <linearGradient id="hm-blk" x2="1">
            <stop stopColor="#08080a" />
            <stop offset=".4" stopColor="#3d3d44" />
            <stop offset="1" stopColor="#0c0c0e" />
          </linearGradient>
        </defs>
        <g fill="none" strokeLinejoin="round">
          <path className="hm-b hm-r0" stroke="#081a86" />
          <path className="hm-b hm-r1" stroke="#0b27bd" />
          <path className="hm-b hm-r2" stroke="#5069e0" strokeDasharray="4 3" />
          <path className="hm-b hm-r3" stroke="#0b27bd" />
          <path className="hm-f hm-r0" stroke="#0a22a8" />
          <path className="hm-f hm-r1" stroke="#1236ff" />
          <path className="hm-f hm-r2" stroke="#9db0ff" strokeDasharray="4 3" />
          <path className="hm-f hm-r3" stroke="#1236ff" />
        </g>
        <text fill="#fff" fontWeight="500" letterSpacing=".6" dominantBaseline="central">
          <textPath href="#hm-mid" textAnchor="end">
            {COPIES.map((i) => (
              <tspan key={i}>
                {'RIZKI ARBIANSYAH '}
                <tspan fill="#ffb60f">■</tspan>
                <tspan fill="#ff9aee">●</tspan>
                <tspan fill="#ff4420">▲</tspan>
                {' WEB DEV & IT '}
                <tspan fill="#ff9aee">●</tspan>
                <tspan fill="#ffb60f">■</tspan>
                <tspan fill="#08a5e3">▲</tspan>{' '}
              </tspan>
            ))}
          </textPath>
        </text>
        <g id="hm-clip">
          <path d="M-17-30H17L14-8H-14Z" fill="#0b27bd" />
          <path d="M-14-25H14M-12-13H12" stroke="#9db0ff" strokeWidth="1.4" strokeDasharray="4 3" />
          <rect x="-18" y="-13" width="36" height="13" rx="3" fill="url(#hm-blk)" />
          <path d="M-13-9H13" stroke="#ffffff40" />
          <rect x="-4" y="-1" width="8" height="8" fill="url(#hm-met)" />
          <circle cy="9" r="6" fill="url(#hm-met)" stroke="#5f646e" strokeWidth=".7" />
          <path d="M-3 13C-13 18-12 36 0 37 11 36 12 24 6 19" fill="none" stroke="#5f646e" strokeWidth="6.4" strokeLinecap="round" />
          <path d="M-3 13C-13 18-12 36 0 37 11 36 12 24 6 19" fill="none" stroke="url(#hm-met)" strokeWidth="5" strokeLinecap="round" />
          <path d="M1 14 7 21" stroke="#e8eaee" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
      <div ref={card} className="hm-card" data-no-flicker>
        <div ref={flip} className="hm-flip">
          <CardFaces flipped={flipped} onFlip={onFlip} />
        </div>
      </div>
    </>
  );
}
