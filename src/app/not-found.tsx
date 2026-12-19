'use client';

import Link from 'next/link';
import Big from '@/common/components/shell/Big';
import Split from '@/common/components/shell/Split';
import { useLanguage } from '@/common/context/LanguageContext';

export default function NotFound() {
  const en = useLanguage().locale !== 'id';
  return (
    <section className="sh-view sh-lost">
      <div className="sh-grid">
        <p className="sh-say">
          <Split text={en ? 'This page doesn’t exist, or it has moved.' : 'Halaman ini tidak ada, atau sudah pindah.'} />
        </p>
        <div>
          <Link className="sh-go" href="/">
            {en ? 'Back home' : 'Kembali ke Beranda'}
          </Link>
          <Link className="sh-go" href="/projects">
            {en ? 'See my projects' : 'Lihat proyek saya'}
          </Link>
        </div>
      </div>
      <Big key={String(en)} text={en ? '404 *lost*' : '404 *nyasar*'} />
    </section>
  );
}
