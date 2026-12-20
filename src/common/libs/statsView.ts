export type Tally = [string, number][];

const PAGES = new Set(['projects', 'blog', 'about', 'contact', 'guestbook', 'stats', 'tools', 'links', 'setup', 'behind-the-scenes']);

/** Bagian situs tempat sebuah alamat berada, misalnya /blog/abc jadi blog. */
export const pageKey = (path: string) => {
  const part = path.split('/')[1] ?? '';
  return part === '' ? 'home' : PAGES.has(part) ? part : 'other';
};

/** Jumlah per kunci dari banyak hari, terbanyak lebih dulu. */
export function sumBy(days: Record<string, number>[], key: (k: string) => string = (k) => k): Tally {
  const sum = new Map<string, number>();
  for (const day of days) for (const [k, v] of Object.entries(day)) sum.set(key(k), (sum.get(key(k)) ?? 0) + v);
  return [...sum].sort((a, b) => b[1] - a[1]);
}

/** Paling banyak `max` baris. Sisanya dilipat jadi `other`, selalu di ujung. */
export function fold(list: Tally, max: number): Tally {
  const named = list.filter(([k]) => k !== 'other');
  let rest = list.reduce((n, [k, v]) => (k === 'other' ? n + v : n), 0);
  const room = rest || named.length > max ? max - 1 : max;
  for (const [, v] of named.slice(room)) rest += v;
  return rest ? [...named.slice(0, room), ['other', rest]] : named;
}

/** Berapa halaman dibuka yang diwakili satu kotak: 1, 2, 5, 10, 20, dan seterusnya. */
export function perSquare(total: number, most = 420): number {
  for (let ten = 1; ; ten *= 10) for (const k of [1, 2, 5]) if (total / (k * ten) <= most) return k * ten;
}

export interface Month {
  key: string;
  days: number;
  /** jumlah kotak kosong sebelum tanggal 1, minggu dimulai hari Senin */
  lead: number;
}

/** Semua bulan dari tanggal pertama sampai tanggal terakhir. */
export function monthsOf(first: string, last: string): Month[] {
  const out: Month[] = [];
  let [y, m] = first.split('-').map(Number);
  for (;;) {
    const key = `${y}-${String(m).padStart(2, '0')}`;
    if (key > last.slice(0, 7)) return out;
    out.push({ key, days: new Date(Date.UTC(y, m, 0)).getUTCDate(), lead: (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7 });
    if (++m > 12) {
      m = 1;
      y++;
    }
  }
}

export interface Box {
  x: number;
  /** tepi atas kumpulan kotaknya */
  y: number;
  w: number;
  labelY: number;
  cols: number;
  rows: number;
}

const GAP = 3;
const LABEL = 32;

/** Letak tiap kelompok kotak. Layar lebar berjajar dan rata bawah, layar sempit bertumpuk. */
export function wallLayout(counts: number[], w: number) {
  const narrow = w < 760;
  const size = narrow ? 13 : w < 1100 ? 17 : 22;
  const step = size + GAP;
  if (narrow) {
    const cols = Math.max(1, Math.floor((w + GAP) / step));
    let y = 0;
    const boxes = counts.map((n): Box => {
      const rows = Math.ceil(n / cols);
      const b = { x: 0, y: y + LABEL, w, labelY: y, cols, rows };
      y += LABEL + rows * step + 18;
      return b;
    });
    return { boxes, size, narrow, height: Math.max(0, y - 18) };
  }
  const each = w / counts.length;
  const cols = Math.max(1, Math.floor((each - 13) / step));
  const most = Math.max(...counts.map((n) => Math.ceil(n / cols)));
  const boxes = counts.map((n, i): Box => {
    const rows = Math.ceil(n / cols);
    return { x: i * each, y: (most - rows) * step, w: each - 16, labelY: most * step + 10, cols, rows };
  });
  return { boxes, size, narrow, height: most * step + 94 };
}

export interface RawRepo {
  name: string;
  language?: string | null;
  pushed_at: string;
}

/** Repositori buatan sendiri. Hasil fork tidak dihitung. */
export const isRepo = (r: unknown): r is RawRepo => {
  const x = r as { name?: unknown; fork?: unknown; pushed_at?: unknown } | null;
  return !!x && typeof x.name === 'string' && x.fork === false && typeof x.pushed_at === 'string';
};
