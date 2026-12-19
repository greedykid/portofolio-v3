import type { Pair } from './nav.ts';

export interface Tech {
  name: string;
  /** nama berkas di public/images/tech */
  logo: string;
  /** warna merek, dipakai untuk isian piksel saat disorot */
  color: string;
  note: Pair;
  /** id proyek di situs ini yang memakainya */
  projects: string[];
}

const LARAVEL = ['berkah-mulia', 'gegares'];
const SELF = ['portofolio'];
const ALL = [...LARAVEL, ...SELF];
const tech = (name: string, logo: string, color: string, id: string, en: string, projects: string[] = []): Tech => ({ name, logo, color, note: [id, en], projects });

/** `projects` hanya diisi kalau teknologinya memang dipakai di proyek itu. */
export const TECH_GROUPS: { title: Pair; items: Tech[] }[] = [
  {
    title: ['(Bikin website dan aplikasi)', '(Building websites and apps)'],
    items: [
      tech('Laravel', 'laravel.svg', '#FF2D20', 'Kerangka utama untuk website yang saya bangun dari nol, termasuk Blade untuk menyusun halamannya.', 'The framework behind the websites I build from scratch, with Blade for putting the pages together.', LARAVEL),
      tech('Livewire', 'livewire.svg', '#FB70A9', 'Bikin halaman Laravel jadi interaktif tanpa banyak JavaScript.', 'Makes Laravel pages interactive without much JavaScript.'),
      tech('PHP', 'php.svg', '#777BB4', 'Bahasa di balik semua proyek Laravel saya.', 'The language behind all my Laravel projects.', LARAVEL),
      tech('MySQL', 'mysql.svg', '#4479A1', 'Tempat produk, kategori, dan pesanan disimpan.', 'Where products, categories and orders are kept.', LARAVEL),
      tech('Tailwind CSS', 'tailwind.svg', '#06B6D4', 'Untuk tampilannya. Ketiga proyek saya memakainya.', 'For the looks. All three of my projects use it.', ALL),
      tech('HTML', 'html.svg', '#E34F26', 'Kerangka dari setiap halaman yang saya buat.', 'The skeleton of every page I make.', ALL),
      tech('CSS', 'css.svg', '#663399', 'Mengatur warna, jarak, dan gerak di halaman.', 'Takes care of colour, spacing and movement on the page.', ALL),
      tech('Next.js', 'nextjs.svg', '#000000', 'Dasar dari website portofolio ini.', 'What this portfolio is built on.', SELF),
      tech('React', 'react.svg', '#61DAFB', 'Untuk bagian yang bisa diklik dan bergerak.', 'For the parts you can click and move.', SELF),
      tech('TypeScript', 'typescript.svg', '#3178C6', 'Biar salah ketik ketahuan sebelum websitenya tayang.', 'It catches my typos before the site goes live.', SELF),
      tech('Java', 'java.svg', '#007396', 'Bahasa berorientasi objek yang jalan di hampir semua perangkat.', 'An object-oriented language that runs on almost any device.'),
      tech('Python', 'python.svg', '#3776AB', 'Bahasa yang ringkas, pas untuk skrip dan otomatisasi.', 'A concise language, great for scripts and automation.'),
    ],
  },
  {
    title: ['(Ditemani AI)', '(With some help from AI)'],
    items: [
      tech('Claude Code', 'claude-code.svg', '#D97757', 'Asisten AI di terminal untuk menulis dan memeriksa kode.', 'An AI assistant in the terminal for writing and checking code.'),
      tech('GPT Codex', 'codex.svg', '#0f0f11', 'Asisten AI dari OpenAI untuk urusan kode.', 'OpenAI’s assistant for working with code.'),
      tech('Antigravity', 'antigravity.webp', '#4285F4', 'Editor kode dari Google dengan agen AI di dalamnya.', 'Google’s code editor with AI agents built in.'),
      tech('Gemini', 'gemini.svg', '#3186FF', 'AI dari Google untuk tanya jawab dan cari ide.', 'Google’s AI for questions and ideas.'),
      tech('OpenCode', 'opencode.svg', '#0f0f11', 'Asisten AI sumber terbuka yang jalan di terminal.', 'An open-source AI assistant that runs in the terminal.'),
      tech('Orca', 'orca.svg', '#0f0f11', 'Tempat menjalankan beberapa agen AI sekaligus.', 'A place to run several AI agents at once.'),
    ],
  },
  {
    title: ['(Alat kerja dan tempat tayangnya)', '(Everyday tools and where things go live)'],
    items: [
      tech('GitHub', 'github.svg', '#181717', 'Tempat kode disimpan, lengkap dengan riwayat perubahannya.', 'Where the code is kept, along with its full history.', SELF),
      tech('Vercel', 'vercel.svg', '#000000', 'Tempat website portofolio ini tayang.', 'Where this portfolio is hosted.', SELF),
      tech('Firebase', 'firebase.svg', '#DD2C00', 'Menyimpan buku tamu dan jumlah kunjungan.', 'Keeps the guestbook and the visit counts.', SELF),
      tech('Cloudflare', 'cloudflare.svg', '#F38020', 'Mengatur domain dan melindungi website.', 'Manages domains and protects websites.'),
      tech('Docker', 'docker.svg', '#2496ED', 'Membungkus aplikasi supaya jalannya sama di semua komputer.', 'Packs an app so it runs the same on every computer.'),
      tech('Ubuntu', 'ubuntu.svg', '#E95420', 'Linux yang saya pakai untuk kerja.', 'The Linux I work on.'),
      tech('VS Code', 'vscode.svg', '#007ACC', 'Editor tempat saya menulis kode.', 'The editor I write code in.'),
    ],
  },
];

export const TECH: Tech[] = TECH_GROUPS.flatMap((g) => g.items);
