export type Pair = readonly [id: string, en: string];

export const NAV = [
  { href: '/', title: ['Beranda', 'Home'], bg: '#1236ff', fg: '#ffffff' },
  { href: '/projects', title: ['Proyek', 'Projects'], bg: '#ffb60f', fg: '#0f0f11' },
  { href: '/about', title: ['Tentang', 'About'], bg: '#ff4420', fg: '#0f0f11' },
  { href: '/blog', title: ['Tulisan', 'Writing'], bg: '#ff9aee', fg: '#0f0f11' },
  { href: '/guestbook', title: ['Buku tamu', 'Guestbook'], bg: '#08a5e3', fg: '#0f0f11' },
  { href: '/contact', title: ['Kontak', 'Contact'], bg: '#05b843', fg: '#0f0f11' },
] as const;

/** Halaman yang tidak ada di menu utama. `parent` menentukan menu yang menyala. */
const SUB: Record<string, { title: Pair; parent: string }> = {
  '/setup': { title: ['Meja kerja', 'My desk'], parent: '/about' },
  '/stats': { title: ['Statistik', 'Stats'], parent: '/' },
  '/links': { title: ['Tautan', 'Links'], parent: '/' },
  '/tools': { title: ['Alat', 'Tools'], parent: '/' },
  '/behind-the-scenes': { title: ['Di balik layar', 'Behind the scenes'], parent: '/' },
};

/** Nama dan nomor proyek untuk header dan transisi. Harus sama dengan PROJECTS, dijaga oleh tes. */
export const PROJECT_NAMES: Record<string, Pair> = {
  'berkah-mulia': ['Berkah Mulia', 'Berkah Mulia'],
  gegares: ['GEGARES', 'GEGARES'],
  portofolio: ['Portofolio ini', 'This portfolio'],
};
const projectIds = Object.keys(PROJECT_NAMES);

export const MORE = ['/stats', '/links', '/tools', '/behind-the-scenes'].map((href) => ({
  href,
  title: SUB[href].title,
}));

export interface PageInfo {
  title: Pair;
  no: string;
  bg: string;
  fg: string;
  parent: string;
  /** true kalau halaman ini punya induk yang disebut di header */
  nested: boolean;
}

export function pageInfo(pathname: string): PageInfo {
  const path = pathname.replace(/\/+$/, '') || '/';
  const sub = SUB[path];
  const parent = sub?.parent ?? NAV.find((n) => n.href !== '/' && (path === n.href || path.startsWith(n.href + '/')))?.href ?? '/';
  const i = NAV.findIndex((n) => n.href === parent);
  const top = NAV[i];
  const item = projectIds.indexOf(path.replace('/projects/', ''));
  return {
    title: sub?.title ?? PROJECT_NAMES[projectIds[item]] ?? (parent === '/' && path !== '/' ? ['Nyasar', 'Lost'] : top.title),
    no: `0${(item < 0 ? i : item) + 1}`,
    bg: top.bg,
    fg: top.fg,
    parent,
    nested: path !== parent,
  };
}
