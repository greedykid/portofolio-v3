import { ribbon, type Dot, type Ribbon } from '@/motion/ribbon';

/** Lebar tali dalam satuan kartu. */
export const STRAP = 42;
/** Jarak dari ujung tali ke tepi atas kartu, supaya pengaitnya masuk ke lubang kartu. */
export const DROP = 26;

type Ctx = CanvasRenderingContext2D;

const TAU = Math.PI * 2;
const BLUE = '#1236ff';
const DEEP = '#0b25b8';
const SKY = '#08a5e3';
const RED = '#ff4420';
const YEL = '#ffb60f';
const GRN = '#05b843';
const PINK = '#ff9aee';
const INK = '#0f0f11';
const PAPER = '#f4f3ee';

const poly = (c: Ctx, ...p: number[]) => {
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.fill();
};
const pie = (c: Ctx, x: number, y: number, r: number, from: number, to: number) => {
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, r, from * TAU, to * TAU);
  c.fill();
};

// bentuk dalam kotak satuan -0.5..0.5, +y ke arah kartu
const SHAPE = {
  arch: (c: Ctx) => pie(c, 0, 0.5, 0.5, 0.5, 1),
  quarter: (c: Ctx) => pie(c, -0.5, -0.5, 1, 0, 0.25),
  quarter2: (c: Ctx) => pie(c, 0.5, 0.5, 1, 0.5, 0.75),
  corner: (c: Ctx) => poly(c, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5),
  dot: (c: Ctx) => pie(c, 0, 0, 0.34, 0, 1),
  glass: (c: Ctx) => poly(c, -0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5),
};

type Tile = { bg: string; ink: string; shape: keyof typeof SHAPE } | { bg: string; ink: string; text: string; size: number };

/** Motif dari kartu ke atas, lalu berulang. `size` dihitung dalam lebar tali. */
const TILES: Tile[] = [
  { bg: YEL, ink: RED, shape: 'arch' },
  { bg: BLUE, ink: PAPER, shape: 'quarter2' },
  { bg: GRN, ink: YEL, shape: 'glass' },
  { bg: PINK, ink: BLUE, shape: 'quarter' },
  { bg: INK, ink: YEL, shape: 'dot' },
  { bg: SKY, ink: PAPER, shape: 'corner' },
  { bg: RED, ink: '#fff', text: 'WEB & IT', size: 3.05 },
  { bg: PAPER, ink: GRN, shape: 'quarter2' },
  { bg: YEL, ink: INK, shape: 'glass' },
  { bg: BLUE, ink: PINK, shape: 'arch' },
];

const outline = (r: Ribbon, w: number) => {
  const n = Math.max(8, Math.ceil(r.length / 5));
  const left: Dot[] = [];
  const right: Dot[] = [];
  for (let i = 0; i <= n; i++) {
    const q = r.at((r.length * i) / n);
    const dx = (Math.cos(q.a) * w) / 2;
    const dy = (Math.sin(q.a) * w) / 2;
    left.push({ x: q.x - dx, y: q.y - dy });
    right.push({ x: q.x + dx, y: q.y + dy });
  }
  const p = new Path2D();
  for (const q of [...right, ...left.reverse()]) p.lineTo(q.x, q.y);
  p.closePath();
  return p;
};

/** Garis sejajar tali, digeser `off` ke samping. */
const along = (c: Ctx, r: Ribbon, off: number, width: number, color: string) => {
  const n = Math.max(8, Math.ceil(r.length / 5));
  c.beginPath();
  for (let i = 0; i <= n; i++) {
    const q = r.at((r.length * i) / n);
    c.lineTo(q.x + Math.cos(q.a) * off, q.y + Math.sin(q.a) * off);
  }
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
};

const place = (c: Ctx, r: Ribbon, s: number, draw: () => void) => {
  const q = r.at(s);
  c.save();
  c.translate(q.x, q.y);
  c.rotate(q.a);
  draw();
  c.restore();
};

const tiles = (c: Ctx, r: Ribbon, w: number, font: string) => {
  let s = w * 0.52;
  for (let i = 0; s < r.length; i++) {
    const t = TILES[i % TILES.length];
    if ('shape' in t) {
      place(c, r, s + w / 2, () => {
        c.scale(w, w);
        c.fillStyle = t.bg;
        c.fillRect(-0.6, -0.52, 1.2, 1.04);
        c.fillStyle = t.ink;
        SHAPE[t.shape](c);
      });
      s += w;
      continue;
    }
    // panel tulisan mengikuti lengkung tali, huruf demi huruf
    const len = t.size * w;
    const n = Math.ceil(len / 6);
    c.fillStyle = t.bg;
    for (let j = 0; j < n && s + (j * len) / n < r.length; j++)
      place(c, r, s + ((j + 0.5) * len) / n, () => c.fillRect(-w * 0.6, -len / n / 2 - 0.6, w * 1.2, len / n + 1.2));
    c.font = `700 ${w * 0.56}px ${font}`;
    c.textAlign = 'center';
    c.fillStyle = t.ink;
    const chars = [...t.text].map((ch) => ({ ch, w: c.measureText(ch).width + w * 0.012 }));
    let u = s + len / 2 + chars.reduce((a, x) => a + x.w, 0) / 2;
    for (const x of chars) {
      const mid = u - x.w / 2;
      u -= x.w;
      if (mid > r.length) continue;
      place(c, r, mid, () => {
        c.rotate(Math.PI / 2);
        c.fillText(x.ch, 0, w * 0.2);
      });
    }
    s += len;
  }
};

/** Satu sisi tali. `under` adalah sisi lain yang kejatuhan bayangannya. */
const side = (c: Ctx, r: Ribbon, w: number, font: string | null, under?: Path2D) => {
  const o = outline(r, w);
  if (under) {
    c.save();
    c.clip(under);
    c.translate(w * 0.12, w * 0.1);
    c.fillStyle = '#00000045';
    c.fill(o);
    c.restore();
  }
  c.save();
  c.clip(o);
  c.fillStyle = font ? BLUE : DEEP;
  c.fill(o);
  if (font) tiles(c, r, w, font);
  // serat tenunan, kelim, lalu cahaya
  c.setLineDash([w * 0.028, w * 0.056]);
  along(c, r, 0, w, '#00000014');
  c.setLineDash([]);
  const hem = w * 0.045;
  for (const s of [-1, 1]) along(c, r, s * (w / 2 - hem * 1.5), hem, '#ffffff55');
  along(c, r, -w * 0.26, w * 0.2, '#ffffff12');
  along(c, r, w / 2, w * 0.2, '#00000024');
  along(c, r, w / 2, w * 0.08, '#00000024');
  if (!font) along(c, r, 0, w, '#0000001f');
  c.restore();
  return o;
};

const metal = (c: Ctx, half: number) => {
  const g = c.createLinearGradient(-half, 0, half, 0);
  const stops: [number, string][] = [[0, '#6f747e'], [0.22, '#eef0f3'], [0.42, '#c3c7ce'], [0.7, '#8b909a'], [0.88, '#dfe2e7'], [1, '#6a6f79']];
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
};
const EDGE = '#4d525c';

const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number | number[]) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};

/** Cincin pipih yang dilewati tali. Titik 0,0 ada di ujung tali. */
const ring = (c: Ctx) => {
  const h = STRAP / 2 + 5.5;
  box(c, -h, -7.5, h * 2, 14, 4);
  c.lineWidth = 5;
  c.strokeStyle = EDGE;
  c.stroke();
  c.lineWidth = 3.8;
  c.strokeStyle = metal(c, h);
  c.stroke();
};

/** Ujung tali yang dilipat ke cincin dan dijahit silang. */
const fold = (c: Ctx) => {
  const h = STRAP / 2;
  const top = -STRAP * 0.62;
  c.save();
  c.fillStyle = '#00000038';
  c.fillRect(-h, top - 2.2, STRAP, 2.2);
  c.fillStyle = BLUE;
  box(c, -h, top, STRAP, 0.5 - top, [0, 0, 2.5, 2.5]);
  c.fill();
  c.clip();
  c.fillStyle = '#0000001c';
  for (let y = top; y < 1; y += 3) c.fillRect(-h, y - 0.5, STRAP, 1);
  let g = c.createLinearGradient(0, -7, 0, 1);
  g.addColorStop(0, '#fff0');
  g.addColorStop(0.45, '#ffffff3d');
  g.addColorStop(1, '#00000066');
  c.fillStyle = g;
  c.fillRect(-h, -7, STRAP, 8);
  g = c.createLinearGradient(-h, 0, h, 0);
  g.addColorStop(0, '#ffffff14');
  g.addColorStop(0.75, '#0000');
  g.addColorStop(1, '#0000003d');
  c.fillStyle = g;
  c.fillRect(-h, top, STRAP, 1 - top);
  const x = h - 4.5;
  const y0 = top + 3.5;
  c.strokeStyle = '#ffffffd9';
  c.lineWidth = 1.25;
  c.setLineDash([3, 2]);
  c.beginPath();
  c.rect(-x, y0, 2 * x, -8 - y0);
  c.moveTo(-x, y0);
  c.lineTo(x, -8);
  c.moveTo(x, y0);
  c.lineTo(-x, -8);
  c.stroke();
  c.restore();
};

/** Tali lengkap: sisi belakang, cincin, sisi depan, lalu lipatannya. `tip` adalah sudut dan skala kartunya. */
export function drawStrap(c: Ctx, front: Dot[], back: Dot[], tip: { x: number; y: number; angle: number; scale: number }, font: string) {
  const w = STRAP * tip.scale;
  const local = (draw: (c: Ctx) => void) => {
    c.save();
    c.translate(tip.x, tip.y);
    c.rotate(tip.angle);
    c.scale(tip.scale, tip.scale);
    draw(c);
    c.restore();
  };
  const under = side(c, ribbon(back), w, null);
  local(ring);
  side(c, ribbon(front), w, font, under);
  local(fold);
}

/** Pengait logam. Ujungnya dipotong di tepi lubang kartu, jadi terlihat masuk ke dalamnya. */
export function drawHook(c: Ctx) {
  const m = metal(c, 9);
  c.lineCap = 'round';
  c.save();
  c.translate(2.5, 2.5);
  c.strokeStyle = '#0f0f1126';
  c.lineWidth = 5.5;
  c.stroke(new Path2D('M-7 25V34M7 25V33'));
  c.restore();
  const part = (x: number, y: number, w: number, h: number, r: number) => {
    box(c, x, y, w, h, r);
    c.fillStyle = m;
    c.strokeStyle = EDGE;
    c.lineWidth = 0.7;
    c.fill();
    c.stroke();
  };
  part(-7, 3.5, 14, 6.5, 2.2);
  part(-4, 10, 8, 4, 1);
  const body = new Path2D('M-4.5 15C-9.5 18-9.2 24-8.6 29-8 35-4.5 38 0 38 4.6 38 8.2 35 8.6 30');
  const gate = new Path2D('M4.5 15.5C8.4 18.5 8.9 23 8.7 29');
  const line = (p: Path2D, width: number, color: string | CanvasGradient) => {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(p);
  };
  c.save();
  c.beginPath();
  c.rect(-20, 0, 40, 36.5);
  c.clip();
  line(body, 6.2, EDGE);
  line(gate, 4.6, EDGE);
  line(body, 4.8, metal(c, 11.5));
  line(gate, 3.2, '#d9dce2');
  line(new Path2D('M-9.6 21C-10 25-9.6 28-9.2 31'), 1.1, '#ffffffd0');
  c.restore();
  part(-7, 12.8, 14, 5.6, 2.6);
  c.fillStyle = '#ffffffb0';
  c.fillRect(-4.5, 14, 5, 1);
}
