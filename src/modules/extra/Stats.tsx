'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  detectClientEnvironment,
  fetchLiveGitHubStats,
  subscribeToSiteStats,
  type ClientEnvironment,
  type GitHubStats,
  type SiteDailyStats,
} from '@/common/libs/analytics';
import { useLanguage } from '@/common/context/LanguageContext';
import Go from '@/common/components/shell/Go';
import Page from './Page';

const SERIES = [
  { key: 'pageviews', id: 'Halaman dibuka', en: 'Page views', color: '#1236ff' },
  { key: 'visitors', id: 'Pengunjung', en: 'Visitors', color: '#ff4420' },
  { key: 'sessions', id: 'Sesi', en: 'Sessions', color: '#0f0f11' },
] as const;

const GROUPS = [
  { key: 'pages', id: 'Halaman yang sering dibuka', en: 'Most visited pages' },
  { key: 'browsers', id: 'Browser', en: 'Browsers' },
  { key: 'devices', id: 'Perangkat', en: 'Devices' },
  { key: 'operatingSystems', id: 'Sistem operasi', en: 'Operating systems' },
] as const;

const total = (rows: SiteDailyStats[], key: (typeof SERIES)[number]['key']) => rows.reduce((n, r) => n + (r[key] || 0), 0);

function top(rows: SiteDailyStats[], key: (typeof GROUPS)[number]['key']): [string, number][] {
  const sum: Record<string, number> = {};
  for (const r of rows) for (const [k, v] of Object.entries(r[key] || {})) if (typeof v === 'number') sum[k] = (sum[k] || 0) + v;
  return Object.entries(sum)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
}

export default function Stats() {
  const { locale } = useLanguage();
  const en = locale !== 'id';
  const t = (id: string, eng: string) => (en ? eng : id);
  const num = (n: number) => n.toLocaleString(en ? 'en-US' : 'id-ID');
  const [rows, setRows] = useState<SiteDailyStats[]>([]);
  const [load, setLoad] = useState<'wait' | 'ok' | 'fail'>('wait');
  const [github, setGithub] = useState<GitHubStats | null | undefined>(undefined);
  const [me, setMe] = useState<ClientEnvironment | null>(null);

  useEffect(() => {
    setMe(detectClientEnvironment());
    let on = true;
    fetchLiveGitHubStats('greedykid').then((g) => on && setGithub(g));
    const off = subscribeToSiteStats(
      (r) => {
        if (!on) return;
        setRows(r);
        setLoad('ok');
      },
      () => on && setLoad('fail')
    );
    return () => {
      on = false;
      off();
    };
  }, []);

  const groups = useMemo(() => GROUPS.map((g) => ({ ...g, items: top(rows, g.key) })), [rows]);

  return (
    <Page
      title={t('Statistik', 'Stats')}
      intro={t('Siapa saja yang mampir ke sini, dihitung per hari tanpa menyimpan data pribadi.', 'How many people stop by, counted per day without keeping personal data.')}
    >
      {load !== 'ok' || !rows.length ? (
        <p className="sh-say ex-none" role="status">
          {load === 'wait'
            ? t('Mengambil angkanya...', 'Fetching the numbers...')
            : load === 'fail'
              ? t('Angkanya belum bisa dimuat. Coba lagi nanti, ya.', 'The numbers can’t be loaded right now. Please try again later.')
              : t('Belum ada kunjungan yang tercatat.', 'No visits recorded yet.')}
        </p>
      ) : (
        <>
          <dl className="ex-sum">
            {SERIES.map((s) => (
              <div key={s.key}>
                <dt className="sh-lab">({s[en ? 'en' : 'id']})</dt>
                <dd>{num(total(rows, s.key))}</dd>
              </div>
            ))}
          </dl>
          <Chart rows={rows} en={en} />
          <div className="ex-two">
            {groups.map((g) => {
              const max = Math.max(1, ...g.items.map((x) => x[1]));
              return (
                <section key={g.key}>
                  <h2 className="sh-lab">({g[en ? 'en' : 'id']})</h2>
                  <ul className="ex-bars">
                    {g.items.map(([k, v]) => (
                      <li key={k}>
                        <span>{k}</span>
                        <b>{num(v)}</b>
                        <i style={{ width: `${Math.max(2, (v / max) * 100)}%` }} />
                      </li>
                    ))}
                    {!g.items.length && <li className="sh-mute">{t('Belum ada data', 'No data yet')}</li>}
                  </ul>
                </section>
              );
            })}
          </div>
        </>
      )}
      <div className="ex-two ex-last">
        <section>
          <h2 className="sh-lab">(GitHub)</h2>
          {github ? (
            <dl className="sh-meta ex-meta">
              <dt>{t('Repositori', 'Repositories')}</dt>
              <dd>{num(github.publicRepos)}</dd>
              <dt>{t('Pengikut', 'Followers')}</dt>
              <dd>{num(github.followers)}</dd>
              <dt>{t('Mengikuti', 'Following')}</dt>
              <dd>{num(github.following)}</dd>
              <dt>{t('Sejak', 'Since')}</dt>
              <dd>{new Date(github.createdAt).getFullYear()}</dd>
            </dl>
          ) : (
            <p className="sh-mute ex-none">
              {github === undefined
                ? t('Mengambil profilnya...', 'Fetching the profile...')
                : t('Profil GitHub belum bisa dimuat.', 'The GitHub profile isn’t available right now.')}
            </p>
          )}
          <p>
            <Go href="https://github.com/greedykid">{t('Buka GitHub', 'Open GitHub')}</Go>
          </p>
        </section>
        {me && me.device !== 'Unknown' && (
          <section>
            <h2 className="sh-lab">({t('Perangkatmu sekarang', 'Your device right now')})</h2>
            <dl className="sh-meta ex-meta">
              <dt>Browser</dt>
              <dd>{me.browser}</dd>
              <dt>{t('Sistem', 'System')}</dt>
              <dd>{me.os}</dd>
              <dt>{t('Perangkat', 'Device')}</dt>
              <dd>
                {me.device}, {me.screen}
              </dd>
              <dt>{t('Zona waktu', 'Time zone')}</dt>
              <dd>{me.timezone}</dd>
            </dl>
          </section>
        )}
      </div>
    </Page>
  );
}

function Chart({ rows, en }: { rows: SiteDailyStats[]; en: boolean }) {
  const W = 900;
  const H = 280;
  const P = { t: 18, r: 20, b: 36, l: 44 };
  const max = Math.max(1, ...rows.flatMap((r) => SERIES.map((s) => r[s.key] || 0)));
  const x = (i: number) => (rows.length === 1 ? W / 2 : P.l + (i / (rows.length - 1)) * (W - P.l - P.r));
  const y = (v: number) => H - P.b - (v / max) * (H - P.t - P.b);
  const every = Math.ceil(rows.length / 9);
  const ticks = [...new Set([0, Math.round(max / 2), max])];
  return (
    <figure className="ex-chart">
      <figcaption>
        {SERIES.map((s) => (
          <span key={s.key}>
            <i style={{ background: s.color }} />
            {s[en ? 'en' : 'id']}
          </span>
        ))}
      </figcaption>
      <div className="ex-scroll" tabIndex={0} role="group" aria-label={en ? 'Daily visits chart' : 'Grafik kunjungan harian'}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={en ? `Daily visits over ${rows.length} days, at most ${max} a day` : `Kunjungan harian selama ${rows.length} hari, paling banyak ${max} sehari`}>
          {ticks.map((v) => (
            <g key={v}>
              <path d={`M${P.l} ${y(v)}H${W - P.r}`} stroke="#c9c9c1" />
              <text x={P.l - 10} y={y(v) + 4} textAnchor="end">
                {v}
              </text>
            </g>
          ))}
          {SERIES.map((s) => (
            <g key={s.key}>
              <path d={rows.map((r, i) => `${i ? 'L' : 'M'}${x(i)} ${y(r[s.key] || 0)}`).join('')} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" />
              {rows.map((r, i) => (
                <circle key={r.id} cx={x(i)} cy={y(r[s.key] || 0)} r={rows.length > 30 ? 2.5 : 4.5} fill={s.color} stroke="#f4f3ee" strokeWidth="1.5">
                  <title>{`${r.date}: ${r[s.key] || 0} ${s[en ? 'en' : 'id'].toLowerCase()}`}</title>
                </circle>
              ))}
            </g>
          ))}
          {rows.map((r, i) =>
            i % every ? null : (
              <text key={r.id} x={x(i)} y={H - 10} textAnchor="middle">
                {r.date.slice(8)}/{r.date.slice(5, 7)}
              </text>
            )
          )}
        </svg>
      </div>
    </figure>
  );
}
