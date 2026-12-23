export interface Dot {
  x: number;
  y: number;
}

/**
 * Garis tengah pita yang bisa dibaca per jarak. Titik pertama ada di ujung kartu.
 * `at(s)` memberi posisi dan sudutnya, dengan sumbu y lokal mengarah ke kartu.
 */
export function ribbon(pts: Dot[]) {
  const sum = [0];
  for (let i = 1; i < pts.length; i++) sum[i] = sum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  const length = sum[sum.length - 1];
  let j = 1;
  return {
    length,
    at(s: number) {
      const d = Math.max(0, Math.min(length, s));
      // pembacaan hampir selalu berurutan, jadi dilanjutkan dari ruas terakhir
      if (d < sum[j - 1]) j = 1;
      while (j < sum.length - 1 && sum[j] < d) j++;
      const a = pts[j - 1];
      const b = pts[j];
      const k = (d - sum[j - 1]) / (sum[j] - sum[j - 1] || 1);
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, a: Math.atan2(a.y - b.y, a.x - b.x) - Math.PI / 2 };
    },
  };
}

export type Ribbon = ReturnType<typeof ribbon>;
