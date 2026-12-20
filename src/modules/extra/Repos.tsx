'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import Go from '@/common/components/shell/Go';
import type { Repo } from '@/common/libs/analytics';
import { dayKey } from '@/common/libs/visits';
import { REST, day, label, num } from './statsText';

const GITHUB = 'https://github.com/greedykid';
const LANG: Record<string, string> = { JavaScript: '#ffb60f', Blade: '#ff4420', PHP: '#1236ff', Kotlin: '#ff9aee', TypeScript: '#08a5e3', HTML: '#05b843' };
const kind = (r: Repo) => (Object.hasOwn(LANG, r.language) ? r.language : 'other');
const tint = (k: string) => ({ '--c': LANG[k] ?? REST }) as CSSProperties;

/** Repositori GitHub: satu ubin satu repositori, warnanya bahasa utamanya. */
export default function Repos({ repos, en }: { repos: Repo[] | null | undefined; en: boolean }) {
  const t = (id: string, eng: string) => (en ? eng : id);
  const [over, setOver] = useState<Repo | null>(null);
  const [hint, setHint] = useState('');
  const [pick, setPick] = useState('');
  const year = dayKey().slice(0, 4);

  const { kinds, tiles } = useMemo(() => {
    const n = new Map<string, number>();
    for (const r of repos ?? []) n.set(kind(r), (n.get(kind(r)) ?? 0) + 1);
    const order = [...n].sort((a, b) => Number(a[0] === 'other') - Number(b[0] === 'other') || b[1] - a[1]);
    const at = new Map(order.map(([k], i) => [k, i]));
    return { kinds: order, tiles: [...(repos ?? [])].sort((a, b) => at.get(kind(a))! - at.get(kind(b))!) };
  }, [repos]);

  const date = (d: string) => day(d, en, { day: 'numeric', month: 'short', ...(d.startsWith(year) ? {} : { year: 'numeric' }) });
  const fresh = (repos ?? []).filter((r) => r.date.startsWith(year)).length;
  const lit = hint || pick;

  return (
    <section className="sh-grid st-part st-two" data-no-flicker="">
      <div>
        <h2 className="sh-lab">{t('Di luar situs ini', 'Outside this site')}</h2>
        {repos ? (
          <>
            <p className="st-big">
              {t(
                `${num(repos.length, en)} repositori buatan sendiri di GitHub${fresh ? `, ${num(fresh, en)} di antaranya diperbarui tahun ini` : ''}.`,
                `${num(repos.length, en)} GitHub repositories of my own${fresh ? `, ${num(fresh, en)} of them updated this year` : ''}.`
              )}
            </p>
            <ul className={`st-tiles${over || lit ? ' st-dim' : ''}`} aria-label={t('Semua repositori menurut bahasa', 'All repositories by language')} onPointerLeave={() => setOver(null)}>
              {tiles.map((r) => (
                <li key={r.name}>
                  <a
                    href={`${GITHUB}/${r.name}`}
                    aria-label={r.language ? `${r.name}, ${r.language}` : r.name}
                    style={tint(kind(r))}
                    className={(over ? over === r : kind(r) === lit) ? 'st-on' : undefined}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(r)}
                    onFocus={() => setOver(r)}
                    onBlur={() => setOver(null)}
                  />
                </li>
              ))}
            </ul>
            <p className="st-info">
              {over ? (
                <>
                  {over.name} <span className="sh-mute">{[over.language, t(`diperbarui ${date(over.date)}`, `updated ${date(over.date)}`)].filter(Boolean).join(', ')}</span>
                </>
              ) : (
                <span className="sh-mute">{t('Satu ubin, satu repositori. Warnanya menandai bahasa.', 'One tile, one repository. The colour shows the language.')}</span>
              )}
            </p>
            <ul className="st-kinds">
              {kinds.map(([k, n]) => (
                <li key={k}>
                  <button
                    type="button"
                    aria-pressed={pick === k}
                    style={tint(k)}
                    onClick={() => setPick(pick === k ? '' : k)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setHint(k)}
                    onPointerLeave={() => setHint('')}
                  >
                    <i />
                    <span>{label(k, en)}</span>
                    <small>{n}</small>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="st-big" role="status">
            {repos === undefined ? t('Mengambil daftar repositori...', 'Fetching the repositories...') : t('Daftar repositorinya belum bisa dimuat.', 'The repositories can’t be loaded right now.')}
          </p>
        )}
      </div>
      <div>
        {repos && (
          <>
            <h3 className="sh-lab">{t('Terakhir diperbarui', 'Last updated')}</h3>
            <ul className="st-new">
              {repos.slice(0, 5).map((r) => (
                <li key={r.name}>
                  <a href={`${GITHUB}/${r.name}`} style={tint(kind(r))}>
                    <i />
                    <span>{r.name}</span>
                    <small>{date(r.date)}</small>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
        <Go href={GITHUB}>{t('Buka GitHub', 'Open GitHub')}</Go>
      </div>
    </section>
  );
}
