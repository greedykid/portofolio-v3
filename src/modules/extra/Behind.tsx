'use client';

import { useLanguage } from '@/common/context/LanguageContext';
import type { Pair } from '@/common/constant/nav';
import Go from '@/common/components/shell/Go';
import Page from './Page';

const PARTS: { mark: string; title: Pair; text: Pair }[] = [
  {
    mark: 's0',
    title: ['Dibangun dengan Next.js dan TypeScript', 'Built with Next.js and TypeScript'],
    text: [
      'Halamannya sudah jadi sejak di server, jadi cepat terbuka. Proyek dan tulisan tetap terbaca walau JavaScript-nya mati.',
      'Pages are ready on the server, so they open fast. Projects and posts stay readable even with JavaScript switched off.',
    ],
  },
  {
    mark: 's1',
    title: ['Lanyard yang bisa ditarik', 'A lanyard you can pull'],
    text: [
      'Talinya terdiri dari banyak titik yang saling menarik, dihitung ulang puluhan kali per detik. Kartunya ikut berayun karena ada beratnya.',
      'The strap is a chain of points pulling on each other, worked out dozens of times a second. The card swings because it has weight.',
    ],
  },
  {
    mark: 's2',
    title: ['Bentuk yang jatuh di atas huruf', 'Shapes that land on the letters'],
    text: [
      'Bentuk di Beranda mendarat di lekuk hurufnya, bukan di garis lurus. Coba ambil satu, lalu lempar.',
      'The shapes on the home page land on the curves of the letters, not on a straight line. Grab one and throw it.',
    ],
  },
  {
    mark: 's4',
    title: ['Bintik warna di belakang kursor', 'Colour dots behind the cursor'],
    text: [
      'Bintiknya mengalir seperti cairan. Huruf yang terlewati ikut berkedip sebentar, lalu kembali seperti semula.',
      'The dots flow like liquid. Letters they pass over flicker for a moment, then settle back.',
    ],
  },
  {
    mark: 's0',
    title: ['Semua animasi ditulis sendiri', 'Every animation is hand-written'],
    text: [
      'Tidak ada library animasi. Hitungannya dipisah dari tampilan supaya bisa diuji, dan jejak kursor serta bentuknya berhenti begitu sudah diam.',
      'There’s no animation library. The maths is kept apart from the visuals so it can be tested, and the cursor trail and shapes stop once they settle.',
    ],
  },
  {
    mark: 's1',
    title: ['Bisa dibuat tenang', 'It can be calm'],
    text: [
      'Kalau perangkatmu diatur untuk mengurangi gerakan, animasinya mati. Semua tautan dan formulir juga bisa dipakai lewat keyboard.',
      'If your device asks for less motion, the animations switch off. Every link and form also works from the keyboard.',
    ],
  },
  {
    mark: 's2',
    title: ['Dua bahasa', 'Two languages'],
    text: [
      'Bahasa Indonesia dan Inggris bisa diganti lewat menu tanpa memuat ulang halaman. Pilihannya diingat di browsermu.',
      'Switch between Indonesian and English in the menu without reloading the page. Your browser remembers the choice.',
    ],
  },
  {
    mark: 's4',
    title: ['Buku tamu di Firestore', 'A guestbook on Firestore'],
    text: [
      'Pesan tamu dan jumlah kunjungan disimpan di Firestore. Email tamu tidak ikut disimpan.',
      'Guest messages and visit counts are kept in Firestore. Guest emails are not stored.',
    ],
  },
];

export default function Behind() {
  const { locale } = useLanguage();
  const l = locale === 'id' ? 0 : 1;
  return (
    <Page
      title={l ? 'Behind the scenes' : 'Di balik layar'}
      intro={l ? 'How this website works, for anyone who likes taking things apart.' : 'Cara kerja website ini, buat kamu yang suka membongkar sesuatu.'}
    >
      <ol className="ex-cells ex-parts">
        {PARTS.map((p) => (
          <li key={p.title[0]}>
            <i className={`sh-${p.mark}`} />
            <h2>{p.title[l]}</h2>
            <p>{p.text[l]}</p>
          </li>
        ))}
      </ol>
      <p className="ex-end">
        <Go href="https://github.com/greedykid/portofolio-v3">{l ? 'See the code on GitHub' : 'Lihat kodenya di GitHub'}</Go>
      </p>
    </Page>
  );
}
