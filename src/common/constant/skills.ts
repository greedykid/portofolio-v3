import type { Pair } from './nav.ts';

export interface Skill {
  mark: 's0' | 's1' | 's2' | 's3' | 's4';
  color: string;
  /** warna teks yang cukup gelap di atas kertas */
  tint: string;
  name: Pair;
  note: Pair;
}

export const SKILLS: Skill[] = [
  {
    mark: 's0',
    color: '#1236ff',
    tint: '#1236ff',
    name: ['Bikin website dengan Laravel', 'Building websites with Laravel'],
    note: ['Saya bangun dari nol pakai Laravel, PHP, dan Tailwind CSS. Enak dibuka di HP, enak juga di layar lebar.', 'Built from scratch with Laravel, PHP and Tailwind CSS. Easy to use on a phone, and just as easy on a big screen.'],
  },
  {
    mark: 's1',
    color: '#ff4420',
    tint: '#ff4420',
    name: ['Merancang database dan sistem', 'Planning databases and systems'],
    note: ['Saya gambar dulu alurnya lewat ERD dan UML, baru bikin database MySQL-nya. Biar tidak bongkar pasang di tengah jalan.', 'I draw it out first with ERD and UML, then build the MySQL database. It saves tearing things apart halfway.'],
  },
  {
    mark: 's2',
    color: '#ffb60f',
    tint: '#b87c00',
    name: ['Membetulkan PC dan printer', 'Fixing PCs and printers'],
    note: ['PC lemot, sistem error, printer ngadat. Saya cari dulu penyebabnya, baru dibetulkan atau pasang ulang Windows atau Linux-nya.', 'Slow PC, system errors, stubborn printer. I find the cause first, then fix it or reinstall Windows or Linux.'],
  },
  {
    mark: 's4',
    color: '#ff9aee',
    tint: '#c44fb3',
    name: ['Mengurus jaringan dan Wi-Fi', 'Sorting out networks and Wi-Fi'],
    note: ['Saya paham dasar jaringan lokal dan Wi-Fi, dan sudah ambil sertifikat LAN dan WAN pakai router Cisco.', 'I know the basics of local networks and Wi-Fi, and I’ve earned LAN and WAN certificates using Cisco routers.'],
  },
];

/** Bagian di antara *bintang* tampil miring. */
export const ABOUT_ME: Pair = [
  'Saya Rizki, lulusan Sistem Informasi Universitas Gunadarma. Saya bikin website pakai *Laravel dan MySQL,* tapi sama nyamannya kalau harus *bongkar PC,* pasang Windows atau Linux, atau cari tahu kenapa printer dan Wi-Fi tiba-tiba ngambek.',
  'I’m Rizki, an Information Systems graduate from Universitas Gunadarma. I build websites with *Laravel and MySQL,* but I’m just as comfortable *opening up a PC,* installing Windows or Linux, or working out why the printer and Wi-Fi are suddenly sulking.',
];
