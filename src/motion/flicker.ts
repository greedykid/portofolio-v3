import { PAL, clamp } from './math.ts';

interface Lit {
  range: Range;
  node: Text;
  at: number;
  color: number;
  next: number;
  every: number;
  until: number;
}

type CaretDoc = Document & {
  caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  caretRangeFromPoint?: (x: number, y: number) => Range | null;
};

const SKIP = '[data-no-flicker], svg, canvas, input, textarea, select, pre';

/**
 * Warnai huruf yang tersentuh bintik kursor lewat CSS Custom Highlight, jadi teks di halaman
 * tidak pernah diubah. Browser yang belum mendukung tidak berkedip.
 */
export function createFlicker(root: HTMLElement, dye: (x: number, y: number) => number) {
  const H = (globalThis as { Highlight?: new () => Highlight }).Highlight;
  if (!H || !('highlights' in CSS)) return { touch() {}, update: () => false, clear() {} };
  const sets = PAL.map((_, i) => {
    const h = new H();
    CSS.highlights.set(`lit-${i}`, h);
    return h;
  });
  const lit: Lit[] = [];
  const doc = document as CaretDoc;

  const paint = (l: Lit) => {
    let n = l.color;
    while (n === l.color) n = Math.floor(Math.random() * PAL.length);
    if (l.color >= 0) sets[l.color].delete(l.range);
    l.color = n;
    sets[n].add(l.range);
  };

  const inside = (r: DOMRect, x: number, y: number) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;

  return {
    touch(x: number, y: number, now: number) {
      const p = doc.caretPositionFromPoint?.(x, y);
      const c = p ? null : doc.caretRangeFromPoint?.(x, y);
      const node = p?.offsetNode ?? c?.startContainer;
      const off = p?.offset ?? c?.startOffset ?? 0;
      if (!(node instanceof Text) || !root.contains(node) || node.parentElement?.closest(SKIP)) return;
      for (const at of [off - 1, off]) {
        if (at < 0 || at >= node.length || !node.data[at].trim()) continue;
        if (lit.some((l) => l.node === node && l.at === at)) return;
        const range = document.createRange();
        range.setStart(node, at);
        range.setEnd(node, at + 1);
        const r = range.getBoundingClientRect();
        if (!inside(r, x, y)) continue;
        const l: Lit = { range, node, at, color: -1, next: 0, every: r.height > 60 ? 260 : 110, until: now + 200 };
        paint(l);
        l.next = now + l.every;
        lit.push(l);
        return;
      }
    },
    /** Kembalikan true selama masih ada huruf yang menyala. */
    update(now: number, hx: number, hy: number) {
      for (let i = lit.length - 1; i >= 0; i--) {
        const l = lit[i];
        const r = l.node.isConnected ? l.range.getBoundingClientRect() : null;
        const gone = !r || (now > l.until && dye(clamp(hx, r.left, r.right), clamp(hy, r.top, r.bottom)) < 0.18 && dye((r.left + r.right) / 2, (r.top + r.bottom) / 2) < 0.18);
        if (gone) {
          sets[l.color].delete(l.range);
          lit.splice(i, 1);
        } else if (now >= l.next) {
          paint(l);
          l.next = now + l.every;
        }
      }
      return lit.length > 0;
    },
    clear() {
      for (const l of lit) sets[l.color].delete(l.range);
      lit.length = 0;
    },
  };
}
