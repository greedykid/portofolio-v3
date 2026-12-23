'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { clamp, fitCanvas, isStill, smooth } from '@/motion/math';
import { CARD, SEGMENTS, STEP_MS, createLanyard, type Point } from '@/motion/lanyard';
import { trail } from '@/motion/trail';
import { useShell } from '@/common/components/shell/ShellContext';
import CardFaces from './CardFaces';
import { DROP, STRAP, drawHook, drawStrap } from './strap';

/** Kartu lanyard yang bisa ditarik dan dibalik. `live` menjatuhkan kartunya. */
export default function Lanyard({ live }: { live: boolean }) {
  const rig = useRef<HTMLCanvasElement>(null);
  const hook = useRef<HTMLCanvasElement>(null);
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
    const strap = rig.current!;
    const clasp = hook.current!;
    // disimpan karena ref sudah kosong saat satu frame terakhir jalan setelah halaman dilepas
    const faces = flip.current!;
    const font = getComputedStyle(document.body).fontFamily;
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

    /** Titik rapat di sepanjang tali, dari kartu ke atas. `side` menggeser ujung atasnya ke samping. */
    const curve = (side: number, a: number) => {
      const S = l.scale;
      const tip = l.rope[SEGMENTS];
      const p = l.rope.map((q: Point, i) => ({ x: q.x + side * (1 - i / SEGMENTS) ** 1.3, y: q.y }));
      const out = [p[0]];
      let from = p[0];
      for (let i = 1; i < SEGMENTS; i++) {
        const q = p[i];
        const to = i === SEGMENTS - 1 ? p[SEGMENTS] : { x: (q.x + p[i + 1].x) / 2, y: (q.y + p[i + 1].y) / 2 };
        for (let k = 1; k <= 6; k++) {
          const u = k / 6;
          const v = 1 - u;
          out.push({ x: v * v * from.x + 2 * v * u * q.x + u * u * to.x, y: v * v * from.y + 2 * v * u * q.y + u * u * to.y });
        }
        from = to;
      }
      out.reverse();
      // di dekat kartu tali lurus mengikuti kemiringan kartu, lalu melengkung bebas
      let s = 0;
      return out.map((q, i) => {
        if (i) s += Math.hypot(q.x - out[i - 1].x, q.y - out[i - 1].y);
        const k = smooth(s / (60 * S));
        return { x: (tip.x - Math.sin(a) * s) * (1 - k) + q.x * k, y: (tip.y - Math.cos(a) * s) * (1 - k) + q.y * k };
      });
    };

    const paint = () => {
      const S = l.scale;
      const e = l.rope[SEGMENTS];
      const a = Math.atan2(l.card.x - e.x, l.card.y - e.y);
      const rot = (-a * 180) / Math.PI;
      // makin sempit layarnya, makin ke kiri talinya, supaya tidak menutupi tombol Menu
      const shift = clamp(390 - W, 0, 70) * 0.45;
      const [left, right] = l.small ? [20 + shift, 2 - shift] : [STRAP * S * 1.08, STRAP * S * 1.08];
      const { x, w, h } = fitCanvas(strap);
      x.clearRect(0, 0, w, h);
      drawStrap(x, curve(-left, a), curve(right, a), { x: e.x, y: e.y, angle: -a, scale: S }, font);
      clasp.style.transform = `translate(${e.x}px,${e.y}px) rotate(${rot}deg) scale(${S})`;
      const o = DROP * S;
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
    const { x: c } = fitCanvas(clasp);
    c.translate(20, 0);
    drawHook(c);
    if (still) {
      l.settle();
      paint();
      // gambar diam ini perlu diulang setelah hurufnya siap
      document.fonts.load(`700 20px ${font}`, 'WEB & IT').then(paint, () => {});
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
    el.style.visibility = strap.style.visibility = clasp.style.visibility = 'visible';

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
      <canvas ref={rig} className="hm-rig" aria-hidden="true" />
      <div ref={card} className="hm-card" data-no-flicker>
        <div ref={flip} className="hm-flip">
          <CardFaces flipped={flipped} onFlip={onFlip} />
        </div>
      </div>
      <canvas ref={hook} className="hm-hook" aria-hidden="true" />
    </>
  );
}
