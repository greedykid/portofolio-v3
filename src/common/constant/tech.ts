import type { Pair } from './nav.ts';

/** Hanya teknologi yang benar-benar dipakai di proyek. `projects` berisi id proyeknya. */
export const TECH: { name: string; projects: string[]; note: Pair }[] = [
  {
    name: 'Laravel',
    projects: ['berkah-mulia', 'gegares'],
    note: ['Kerangka utama untuk website yang saya bangun dari nol.', 'The framework behind the websites I build from scratch.'],
  },
  {
    name: 'PHP',
    projects: ['berkah-mulia', 'gegares'],
    note: ['Bahasa di balik semua proyek Laravel saya.', 'The language behind all my Laravel projects.'],
  },
  {
    name: 'MySQL',
    projects: ['berkah-mulia', 'gegares'],
    note: ['Tempat produk, kategori, dan pesanan disimpan.', 'Where products, categories and orders are kept.'],
  },
  {
    name: 'Tailwind CSS',
    projects: ['berkah-mulia', 'gegares', 'portofolio'],
    note: ['Untuk tampilannya. Ketiga proyek saya memakainya.', 'For the looks. All three of my projects use it.'],
  },
  {
    name: 'Blade',
    projects: ['berkah-mulia', 'gegares'],
    note: ['Untuk menyusun halaman di proyek Laravel.', 'For putting pages together in Laravel projects.'],
  },
  {
    name: 'Next.js',
    projects: ['portofolio'],
    note: ['Dasar dari website portofolio ini.', 'What this portfolio is built on.'],
  },
  {
    name: 'React',
    projects: ['portofolio'],
    note: ['Untuk bagian yang bisa diklik dan bergerak.', 'For the parts you can click and move.'],
  },
  {
    name: 'TypeScript',
    projects: ['portofolio'],
    note: ['Biar salah ketik ketahuan sebelum websitenya tayang.', 'It catches my typos before the site goes live.'],
  },
  {
    name: 'Firebase',
    projects: ['portofolio'],
    note: ['Menyimpan buku tamu dan jumlah kunjungan.', 'Keeps the guestbook and the visit counts.'],
  },
];
