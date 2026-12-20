import { PAL, clamp, fitCanvas, hash, isStill } from './math.ts';

const CELL = 10;
let lastColor = -1;

/** Isi tombol dengan piksel dari arah kursor. Tombol utama mendapat warna acak, yang lain warna teksnya. */
export function createButtonFill(el: HTMLElement, canvas: HTMLCanvasElement, main: boolean) {
  let level = 0;
  let to = 0;
  let raf = 0;
  let last = 0;
  let from = [0, 0.5];
  let color = '';

  const frame = (now: number) => {
    const dt = last ? Math.min(40, now - last) : 16;
    last = now;
    const { x, w: W, h: H } = fitCanvas(canvas);
    // pas ke piksel layar, supaya tidak ada garis tipis di antara kotaknya
    const dpr = canvas.width / W || 1;
    const snap = (v: number) => Math.round(v * dpr) / dpr;
    level = isStill() ? to : to ? Math.min(1, level + dt / 420) : Math.max(0, level - dt / 340);
    const nx = Math.max(1, Math.round(W / CELL));
    const S = W / nx;
    const far = Math.max(from[0], 1 - from[0]) + 0.12;
    x.clearRect(0, 0, W, H);
    x.fillStyle = color;
    if (level)
      for (let j = 0; j * S < H; j++)
        for (let i = 0; i < nx; i++) {
          const d = Math.hypot((i + 0.5) / nx - from[0], (((j + 0.5) * S) / H - from[1]) * 0.12) / far;
          const q = clamp((level * 1.5 - d - hash(i, j) * 0.28) / 0.2);
          if (!q) continue;
          const e = (S * (1 - q)) / 2;
          const x0 = snap(i * S + e);
          const y0 = snap(j * S + e);
          x.fillRect(x0, y0, snap((i + 1) * S - e) - x0, snap((j + 1) * S - e) - y0);
        }
    raf = level === to ? 0 : requestAnimationFrame(frame);
    if (!raf) last = 0;
  };
  const run = () => {
    raf ||= requestAnimationFrame(frame);
  };
  const off = () => {
    to = 0;
    el.removeAttribute('data-up');
    run();
  };
  const on = (e?: PointerEvent) => {
    if (el.dataset.state || el.matches(':disabled') || el.getAttribute('aria-pressed') === 'true') return;
    to = 1;
    if (main) {
      let k = lastColor;
      while (k === lastColor) k = Math.floor(Math.random() * PAL.length);
      lastColor = k;
      color = PAL[k];
      el.style.setProperty('--up', k ? '#0f0f11' : '#fff');
    } else color = '#0f0f11';
    const r = el.getBoundingClientRect();
    from = e ? [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)] : [0, 0.5];
    el.setAttribute('data-up', '');
    run();
  };

  const ac = new AbortController();
  const o = { signal: ac.signal };
  el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && on(e), o);
  el.addEventListener('pointerleave', off, o);
  el.addEventListener('focus', () => el.matches(':focus-visible') && on(), o);
  el.addEventListener('blur', off, o);
  return {
    off,
    stop() {
      ac.abort();
      cancelAnimationFrame(raf);
    },
  };
}
