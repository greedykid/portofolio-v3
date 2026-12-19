'use client';

import { useMemo, useState } from 'react';
import { useLanguage } from '@/common/context/LanguageContext';
import { TOOLS } from '@/common/constant/tools';
import Page from './Page';

const GROUPS = [
  ['all', 'Semua', 'All'],
  ['webdev', 'Web', 'Web'],
  ['database', 'Database', 'Database'],
  ['itsupport', 'IT support', 'IT support'],
  ['networking', 'Jaringan', 'Networking'],
  ['devtools', 'Alat kerja', 'Dev tools'],
] as const;

export default function Tools() {
  const { locale } = useLanguage();
  const en = locale !== 'id';
  const t = (id: string, eng: string) => (en ? eng : id);
  const [find, setFind] = useState('');
  const [group, setGroup] = useState('all');

  const list = useMemo(() => {
    const q = find.trim().toLowerCase();
    return TOOLS.filter(
      (x) => (group === 'all' || x.category === group) && [x.name, x.role, x.description, ...x.tags].some((s) => s.toLowerCase().includes(q))
    );
  }, [find, group]);

  return (
    <Page
      title={t('Alat dan keahlian', 'Tools and skills')}
      intro={t('Semua yang saya pakai untuk bikin website, mengurus komputer, dan belajar jaringan.', 'Everything I use for building websites, looking after computers and studying networks.')}
    >
      <div className="ex-bar">
        <div className="ex-tabs" role="group" aria-label={t('Kelompok', 'Group')}>
          {GROUPS.map(([id, a, b]) => (
            <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)}>
              {t(a, b)} <small>{id === 'all' ? TOOLS.length : TOOLS.filter((x) => x.category === id).length}</small>
            </button>
          ))}
        </div>
        <div className="sh-field ex-find">
          <label htmlFor="ex-find">{t('Cari', 'Search')}</label>
          <input id="ex-find" type="search" value={find} onChange={(e) => setFind(e.target.value)} />
        </div>
      </div>
      {en && <p className="sh-mute ex-lang">The descriptions below are in Indonesian.</p>}
      <p className="sr-only" role="status">
        {list.length} {t('hasil', 'results')}
      </p>
      <div className="ex-cells" lang="id">
        {list.map((x) => (
          <article key={x.name}>
            <p className="sh-lab">
              {x.role} <span>{x.proficiency}</span>
            </p>
            <h2>{x.name}</h2>
            <p>{x.description}</p>
            <p className="sh-mute">{x.tags.join(', ')}</p>
          </article>
        ))}
      </div>
      {!list.length && <p className="sh-say ex-none">{t('Tidak ada yang cocok. Coba kata lain, ya.', 'Nothing matches. Try another word.')}</p>}
    </Page>
  );
}
