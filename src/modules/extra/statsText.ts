const NAMES: Record<string, [string, string]> = {
  home: ['Beranda', 'Home'],
  projects: ['Proyek', 'Work'],
  blog: ['Tulisan', 'Writing'],
  about: ['Tentang', 'About'],
  contact: ['Kontak', 'Contact'],
  guestbook: ['Buku tamu', 'Guestbook'],
  stats: ['Statistik', 'Stats'],
  tools: ['Alat', 'Tools'],
  links: ['Tautan', 'Links'],
  setup: ['Setup', 'Setup'],
  'behind-the-scenes': ['Di balik layar', 'Behind the scenes'],
  Mobile: ['HP', 'Phone'],
  Desktop: ['Komputer', 'Computer'],
  'Other browser': ['Browser lain', 'Other browser'],
  'Other OS': ['Sistem lain', 'Other system'],
  other: ['Lainnya', 'Other'],
};

export const label = (key: string, en: boolean) => (Object.hasOwn(NAMES, key) ? NAMES[key][en ? 1 : 0] : key);
export const COLORS = ['#1236ff', '#ff4420', '#ffb60f', '#05b843', '#ff9aee', '#08a5e3', '#8696ff'] as const;
export const REST = '#a6a69f';

export const num = (n: number, en: boolean) => n.toLocaleString(en ? 'en-US' : 'id-ID');

/** Tanggal 2026-12-19 jadi teks, tanpa bergeser karena zona waktu. */
export const day = (date: string, en: boolean, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(en ? 'en-US' : 'id-ID', { ...o, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

/** "75 halaman", "1 page", "2 pages" */
export const count = (n: number, en: boolean, id: string, one: string, many = `${one}s`) => `${num(n, en)} ${en ? (n === 1 ? one : many) : id}`;
