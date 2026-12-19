'use client';

import { useEffect, useRef } from 'react';
import { isStill } from '@/motion/math';
import { createToys, letterFloor, type Pt, type Toys as World } from '@/motion/toys';

/** Bentuk jatuh setelah huruf besar selesai naik. */
const DELAY = 1350;

/** Lima bentuk yang jatuh dan bertumpuk di atas judul besar milik `.hm`. */
export default function Toys({ live, onCount }: { live: boolean; onCount: (n: number) => void }) {
  const ref = useRef<SVGSVGElement>(null);
  const report = useRef(onCount);
  report.current = onCount;

  useEffect(() => {
    if (!live) return;
    const svg = ref.current!;
    const root = svg.closest('.hm')!;
    const still = isStill();
    const ctx = document.createElement('canvas').getContext('2d')!;
    let world: World | null = null;
    let els: SVGPathElement[] = [];
    let held = -1;
    let key = '';
    let raf = 0;
    let last = 0;
    let dead = false;

    const draw = () => {
      world?.bodies.forEach((b, i) =>
        els[i].setAttribute('transform', `translate(${b.x.toFixed(2)} ${b.y.toFixed(2)})rotate(${(b.a * 57.29578).toFixed(2)})`)
      );
    };
    const frame = (t: number) => {
      world?.step(Math.min(50, t - last || 16));
      last = t;
      draw();
      raf = world?.awake ? requestAnimationFrame(frame) : 0;
    };
    const run = () => {
      if (raf || still) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const build = () => {
      key = `${innerWidth}x${innerHeight}`;
      const o = svg.getBoundingClientRect();
      const huge = root.querySelector('.sh-huge')!;
      const z0 = parseFloat(getComputedStyle(huge).fontSize);
      let base = 0;
      let first = 1e9;
      const letters: Pt[][] = [];
      for (const e of huge.querySelectorAll<HTMLElement>('.sh-c')) {
        const cs = getComputedStyle(e);
        const z = parseFloat(cs.fontSize);
        const r = e.getBoundingClientRect();
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const m = ctx.measureText('W');
        const y = r.y - o.y + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
        base = Math.max(base, y);
        first = Math.min(first, y - 0.71 * z);
        letters.push(...letterFloor(e.textContent!, r.x - o.x, y, z));
      }
      const phone = innerWidth <= 820;
      const room = first - (root.querySelector('.hm-intro')!.getBoundingClientRect().bottom - o.y);
      const unit = phone ? (z0 * 0.56) / 0.4 : z0;
      // di layar pendek jumlahnya dikurangi supaya tidak menutupi tulisan
      const count = phone ? (room > unit * 1.15 ? 4 : room > unit * 0.75 ? 3 : room > unit * 0.5 ? 2 : 0) : 5;
      world = createToys({ w: o.width, base, letters, unit, count, spread: phone ? [0.2, 0.6] : [0.3, 0.34] });
      held = -1;
      els = world.bodies.map((b, i) => {
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        el.setAttribute('d', 'M' + b.l.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L') + 'Z');
        el.setAttribute('fill', b.color);
        el.dataset.i = String(i);
        return el;
      });
      svg.replaceChildren(...els);
      report.current(count);
      if (still) world.settle();
      draw();
      run();
    };

    const at = (e: PointerEvent): Pt => {
      const o = svg.getBoundingClientRect();
      return [e.clientX - o.x, e.clientY - o.y];
    };
    const ac = new AbortController();
    const o = { signal: ac.signal };
    let pointer = 0;
    let lx = 0;
    let ly = 0;
    let lt = 0;
    svg.addEventListener('pointerdown', (e) => {
      const i = els.indexOf(e.target as SVGPathElement);
      if (e.button || i < 0 || still) return;
      e.preventDefault();
      held = i;
      pointer = e.pointerId;
      world!.grab(i, ...at(e));
      svg.append(els[i]);
      svg.classList.add('hm-held');
      run();
    }, o);
    window.addEventListener('pointermove', (e) => {
      if (!world || still) return;
      const [x, y] = at(e);
      const now = performance.now();
      const d = Math.max(8, now - lt) / 1000;
      const fresh = now - lt < 90;
      const vx = (x - lx) / d;
      const vy = (y - ly) / d;
      lx = x;
      ly = y;
      lt = now;
      if (held >= 0) {
        if (e.pointerId === pointer) world.move(x, y);
        return;
      }
      if (e.pointerType !== 'touch' && !e.buttons && fresh && world.sweep(x, y, vx, vy)) run();
    }, { ...o, passive: true });
    const free = (e: PointerEvent) => {
      if (held < 0 || e.pointerId !== pointer) return;
      held = -1;
      world?.release();
      svg.classList.remove('hm-held');
      run();
    };
    window.addEventListener('pointerup', free, o);
    window.addEventListener('pointercancel', free, o);
    let resize = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resize);
      resize = window.setTimeout(() => world && key !== `${innerWidth}x${innerHeight}` && build(), 250);
    }, o);

    const wait = still ? 0 : DELAY;
    const timer = window.setTimeout(() => document.fonts.ready.then(() => !dead && build()), wait);
    return () => {
      dead = true;
      clearTimeout(timer);
      clearTimeout(resize);
      cancelAnimationFrame(raf);
      ac.abort();
      svg.replaceChildren();
    };
  }, [live]);

  return <svg ref={ref} className="hm-toys" aria-hidden="true" />;
}
