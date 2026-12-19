import type { Pair } from './nav.ts';

export interface Gear {
  /** bagian gambar meja yang menyala. Kosong untuk aplikasi, yang tampil di layar monitor */
  spot: string;
  name: Pair;
  kind: Pair;
  note: Pair;
  /** nama pendek untuk layar monitor */
  screen?: string;
}

export const GEAR: { title: Pair; items: Gear[] }[] = [
  {
    title: ['Perangkat', 'Hardware'],
    items: [
      {
        spot: 'pc',
        name: ['PC rakitan', 'Custom desktop PC'],
        kind: ['PC utama', 'Main machine'],
        note: ['Intel Core i5-3470, RAM 16 GB, dan NVIDIA GTX 750 Ti 2 GB. Sebagian besar pekerjaan saya selesai di sini.', 'Intel Core i5-3470, 16 GB of RAM and an NVIDIA GTX 750 Ti with 2 GB. Most of my work gets done here.'],
      },
      {
        spot: 'laptop',
        name: ['Lenovo ThinkPad T430', 'Lenovo ThinkPad T430'],
        kind: ['Laptop kedua', 'Second machine'],
        note: ['Untuk mencoba Linux, bekerja di luar rumah, dan remote ke komputer lain.', 'For trying out Linux, working away from home, and remoting into other computers.'],
      },
      {
        spot: 'monitor',
        name: ['AOC 24V2H', 'AOC 24V2H'],
        kind: ['Monitor', 'Monitor'],
        note: ['Layar IPS 23,8 inci, Full HD, 75 Hz. Cukup lega untuk kode di kiri dan browser di kanan.', 'A 23.8 inch IPS screen, Full HD at 75 Hz. Wide enough for code on the left and a browser on the right.'],
      },
      {
        spot: 'webcam',
        name: ['Hikvision Web Camera', 'Hikvision Web Camera'],
        kind: ['Webcam', 'Webcam'],
        note: ['Dipakai untuk meeting online dan presentasi proyek.', 'For online meetings and project presentations.'],
      },
    ],
  },
  {
    title: ['Aksesori', 'Accessories'],
    items: [
      {
        spot: 'keyboard',
        name: ['Royal Kludge RK71', 'Royal Kludge RK71'],
        kind: ['Keyboard', 'Keyboard'],
        note: ['Keyboard mekanikal 71 tombol. Ringkas, jadi mejanya tetap lega.', 'A 71-key mechanical keyboard. Compact, so the desk stays roomy.'],
      },
      {
        spot: 'mouse',
        name: ['RYUNIX Zero MX0', 'RYUNIX Zero MX0'],
        kind: ['Mouse', 'Mouse'],
        note: ['Mouse nirkabel yang ringan.', 'A light wireless mouse.'],
      },
      {
        spot: 'speaker',
        name: ['Logitech Z120', 'Logitech Z120'],
        kind: ['Speaker', 'Speakers'],
        note: ['Speaker kecil yang cukup dicolok ke USB.', 'Small speakers that only need a USB port.'],
      },
      {
        spot: 'tws',
        name: ['QCY ArcBuds Lite', 'QCY ArcBuds Lite'],
        kind: ['Earbud', 'Earbuds'],
        note: ['Untuk mendengarkan musik waktu butuh fokus.', 'For music when I need to focus.'],
      },
    ],
  },
  {
    title: ['Aplikasi', 'Software'],
    items: [
      {
        spot: '',
        name: ['Windows 10 Pro', 'Windows 10 Pro'],
        kind: ['Sistem operasi', 'Operating system'],
        note: ['Sudah dirampingkan dengan AtlasOS supaya lebih enteng di PC lama.', 'Trimmed down with AtlasOS so it runs lighter on an older PC.'],
        screen: 'Windows 10',
      },
      {
        spot: '',
        name: ['Visual Studio Code', 'Visual Studio Code'],
        kind: ['Editor utama', 'Main editor'],
        note: ['Tempat saya menulis PHP, TypeScript, dan hampir semua kode lainnya.', 'Where I write PHP, TypeScript and nearly everything else.'],
        screen: 'VS Code',
      },
      {
        spot: '',
        name: ['Antigravity IDE', 'Antigravity IDE'],
        kind: ['Editor dengan AI', 'AI editor'],
        note: ['Saya pakai saat ingin mengerjakan kode bareng AI.', 'I use it when I want to work on code together with AI.'],
        screen: 'Antigravity',
      },
      {
        spot: '',
        name: ['XAMPP', 'XAMPP'],
        kind: ['Server lokal', 'Local server'],
        note: ['Menjalankan Apache, MySQL, dan PHP di PC sendiri. GEGARES dan Berkah Mulia dibangun di sini.', 'Runs Apache, MySQL and PHP on my own PC. GEGARES and Berkah Mulia were built on it.'],
        screen: 'XAMPP',
      },
      {
        spot: '',
        name: ['Windows Terminal', 'Windows Terminal'],
        kind: ['Terminal', 'Terminal'],
        note: ['Dipasangkan dengan PowerShell 7 dan Starship.', 'Paired with PowerShell 7 and Starship.'],
        screen: 'Terminal',
      },
      {
        spot: '',
        name: ['Tailscale', 'Tailscale'],
        kind: ['Jaringan pribadi', 'Private network'],
        note: ['Menyambungkan PC dan laptop dengan aman dari mana saja.', 'Connects my PC and laptop safely from anywhere.'],
        screen: 'Tailscale',
      },
      {
        spot: '',
        name: ['Git Bash', 'Git Bash'],
        kind: ['Versi kode', 'Version control'],
        note: ['Untuk menyimpan riwayat kode dan mengirimnya ke GitHub.', 'For keeping code history and sending it to GitHub.'],
        screen: 'Git Bash',
      },
    ],
  },
];
