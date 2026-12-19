'use client';

import Big from '@/common/components/shell/Big';
import Go from '@/common/components/shell/Go';
import Split from '@/common/components/shell/Split';
import { useLanguage } from '@/common/context/LanguageContext';

export default function Lost() {
  const en = useLanguage().locale !== 'id';
  return (
    <section className="sh-view sh-lost">
      <div className="sh-grid">
        <p className="sh-say">
          <Split text={en ? 'This page doesn’t exist, or it has moved.' : 'Halaman ini tidak ada, atau sudah pindah.'} />
        </p>
        <div className="sh-row">
          <Go main href="/">
            {en ? 'Back home' : 'Kembali ke Beranda'}
          </Go>
          <Go href="/projects">{en ? 'See my projects' : 'Lihat proyek saya'}</Go>
        </div>
      </div>
      <Big key={String(en)} text={en ? '404 *lost*' : '404 *nyasar*'} />
    </section>
  );
}
