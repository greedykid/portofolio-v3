export const PAL = ['#1236ff', '#08a5e3', '#ff4420', '#ffb60f', '#05b843', '#ff9aee'] as const;

/** Angka acak 0..1 yang selalu sama untuk pasangan input yang sama. */
export function hash(a: number, b: number): number {
  let h = Math.imul(a + 11, 374761393) ^ Math.imul(b + 7, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const smooth = (v: number) => {
  const c = clamp(v);
  return c * c * (3 - 2 * c);
};

/** Samakan ukuran kanvas dengan ukuran tampilnya, maksimal 2x kepadatan piksel. */
export function fitCanvas(c: HTMLCanvasElement) {
  const w = c.offsetWidth;
  const h = c.offsetHeight;
  const q = Math.min(2, window.devicePixelRatio || 1);
  const cw = Math.round(w * q);
  const ch = Math.round(h * q);
  if (c.width !== cw || c.height !== ch) {
    c.width = cw;
    c.height = ch;
  }
  const x = c.getContext('2d')!;
  x.setTransform(q, 0, 0, q, 0, 0);
  return { x, w, h };
}

export const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
