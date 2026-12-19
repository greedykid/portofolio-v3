'use client';

import { useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/common/context/LanguageContext';
import { TOOLS } from '@/common/constant/tools';
import { Fill } from '@/common/components/shell/Go';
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
  const box = useRef<HTMLInputElement>(null);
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
            <button key={id} type="button" data-no-flicker="" aria-pressed={group === id} onClick={() => setGroup(id)}>
              <Fill quiet={group === id} />
              {t(a, b)} <small>{id === 'all' ? TOOLS.length : TOOLS.filter((x) => x.category === id).length}</small>
            </button>
          ))}
        </div>
        <label className="sh-f ex-find">
          <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="7.5" cy="7.5" r="5.5" />
            <path d="m12 12 5 5" />
          </svg>
          <input
            ref={box}
            id="ex-find"
            type="search"
            aria-label={t('Cari alat', 'Search tools')}
            placeholder={t('Cari alat, misalnya Laravel', 'Search, for example Laravel')}
            value={find}
            onChange={(e) => setFind(e.target.value)}
          />
          {find && (
            <button
              type="button"
              className="sh-t"
              onClick={() => {
                setFind('');
                box.current!.focus();
              }}
            >
              {t('Hapus', 'Clear')}
            </button>
          )}
        </label>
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
