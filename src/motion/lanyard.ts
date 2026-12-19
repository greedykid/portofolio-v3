import { clamp } from './math.ts';

export interface Point {
  x: number;
  y: number;
  px: number;
  py: number;
}

/** Jumlah ruas tali. */
export const SEGMENTS = 9;
/** Ukuran kartu sebelum diskalakan. */
export const CARD = { w: 258, h: 396 } as const;
/** Satu langkah simulasi dalam milidetik. */
export const STEP_MS = 16;

const set = (p: Point, x: number, y: number, vx = 0, vy = 0) => {
  p.x = x;
  p.y = y;
  p.px = x - vx;
  p.py = y - vy;
};

const move = (p: Point, g: number, drag: number) => {
  const vx = (p.x - p.px) * drag;
  const vy = (p.y - p.py) * drag;
  p.px = p.x;
  p.py = p.y;
  p.x += vx;
  p.y += vy + g;
};

const link = (a: Point, b: Point, l: number, wa: number, wb: number) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const k = (d - l) / d / (wa + wb);
  a.x += dx * k * wa;
  a.y += dy * k * wa;
  b.x -= dx * k * wb;
  b.y -= dy * k * wb;
};

/** Tali verlet dari tepi atas, dengan kartu yang menggantung di ujungnya. Tidak menyentuh DOM. */
export function createLanyard() {
  const rope: Point[] = Array.from({ length: SEGMENTS + 1 }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
  const card: Point = { x: 0, y: 0, px: 0, py: 0 };
  const tip = rope[SEGMENTS];
  let W = 0;
  let H = 0;
  let base = 1;
  let scale = 1;
  let anchor = 0;
  let turn = 0;
  let flipped = false;
  let t = 0;
  let held: { dx: number; dy: number; x: number; y: number } | null = null;

  const small = () => W <= 820;
  // di HP kartu yang dibalik membesar ke tengah, supaya tautannya mudah disentuh
  const big = () => small() && flipped;
  const goal = () => (big() ? Math.min(1.2, (W - 84) / CARD.w, (H - 190) / CARD.h) : base);
  const rest = () => ({
    x: big() ? W / 2 : W * (small() ? 0.755 : 0.785),
    y: small() ? (big() ? 110 : Math.min(H * 0.165, 150)) : H * (W >= 1200 ? (H < 800 ? 0.115 : 0.14) : 0.17),
  });
  const slack = () => (rest().y + 30) / SEGMENTS;
  const hang = () => CARD.h * scale * 0.5 + 22 * scale;

  return {
    rope,
    card,
    get scale() {
      return scale;
    },
    get turn() {
      return turn;
    },
    get flipped() {
      return flipped;
    },
    get small() {
      return small();
    },
    get held() {
      return !!held;
    },
    /** Waktu simulasi sejak kartu dijatuhkan, dalam milidetik. */
    get time() {
      return t;
    },
    rest,
    resize(w: number, h: number) {
      W = w;
      H = h;
      base = small() ? clamp(Math.min(W / 590, H / 1330), 0.53, 0.78) : clamp(Math.min(W / 1320, H / 900), 0.66, 1.14);
    },
    /** Langsung di posisi diam, untuk mode gerak dikurangi. */
    settle() {
      scale = goal();
      anchor = rest().x;
      turn = flipped ? 180 : 0;
      rope.forEach((p, i) => set(p, anchor, -30 + slack() * i));
      set(card, anchor, rest().y + hang());
    },
    /** Jatuh dari luar layar dengan ayunan. */
    drop() {
      scale = goal();
      const r = rest();
      anchor = r.x;
      t = 0;
      rope.forEach((p, i) => set(p, r.x - i * W * 0.018, -30 - i * 6, i * 0.8, 0));
      set(card, r.x - W * 0.2, -CARD.h * scale, 9, 0);
    },
    grab(x: number, y: number) {
      held = { dx: x - card.x, dy: y - card.y, x, y };
    },
    move(x: number, y: number) {
      if (held) {
        held.x = x;
        held.y = y;
      }
    },
    release() {
      held = null;
    },
    flip() {
      flipped = !flipped;
      card.py += 5;
    },
    step() {
      t += STEP_MS;
      scale += (goal() - scale) * 0.12;
      anchor += (rest().x - anchor) * 0.12;
      for (let i = 1; i <= SEGMENTS; i++) move(rope[i], 0.5, 0.985);
      move(card, 0.75, t < 900 ? 0.99 : 0.972);
      const d = Math.hypot(card.x - card.px, card.y - card.py);
      const max = 20 * scale;
      if (d > max && !held) {
        card.px = card.x - ((card.x - card.px) * max) / d;
        card.py = card.y - ((card.y - card.py) * max) / d;
      }
      card.x += Math.sin(t / 1700) * 0.012;
      if (held) {
        card.x += (held.x - held.dx - card.x) * 0.5;
        card.y += (held.y - held.dy - card.y) * 0.5;
      }
      const top = rope[0];
      top.x = anchor;
      top.y = -30;
      const l = slack();
      const h = hang();
      for (let k = 0; k < 14; k++) {
        for (let i = 0; i < SEGMENTS; i++) link(rope[i], rope[i + 1], l, i ? 1 : 0, 1);
        link(tip, card, h, 1, held ? 0.01 : 0.12);
        top.x = anchor;
        top.y = -30;
      }
      turn += ((flipped ? 180 : 0) + clamp((card.x - card.px) * 1.6, -26, 26) - turn) * 0.13;
    },
  };
}
