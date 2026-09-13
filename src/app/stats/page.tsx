'use client';

import { useEffect, useMemo, useState } from 'react';
import Container from '@/common/components/elements/Container';
import { FiActivity, FiCheckCircle, FiGithub } from 'react-icons/fi';
import { useLanguage } from '@/common/context/LanguageContext';
import {
  detectClientEnvironment,
  fetchLiveGitHubStats,
  subscribeToSiteStats,
  type ClientEnvironment,
  type GitHubStats,
  type SiteDailyStats,
} from '@/common/libs/analytics';

function sumMetric(rows: SiteDailyStats[], key: 'pageviews' | 'visitors' | 'sessions') {
  return rows.reduce((total, row) => total + (row[key] || 0), 0);
}

function aggregateMap(rows: SiteDailyStats[], key: 'pages' | 'browsers' | 'devices' | 'operatingSystems') {
  const result: Record<string, number> = {};
  for (const row of rows) {
    for (const [label, value] of Object.entries(row[key] || {})) {
      if (typeof value === 'number') result[label] = (result[label] || 0) + value;
    }
  }
  return Object.entries(result).sort((a, b) => b[1] - a[1]).slice(0, 6);
}

export default function StatsPage() {
  const { locale } = useLanguage();
  const [githubStats, setGithubStats] = useState<GitHubStats | null>(null);
  const [siteStats, setSiteStats] = useState<SiteDailyStats[]>([]);
  const [clientInfo, setClientInfo] = useState<ClientEnvironment>(() => detectClientEnvironment());
  const [loading, setLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  useEffect(() => {
    setClientInfo(detectClientEnvironment());
    let mounted = true;

    fetchLiveGitHubStats('greedykid').then((github) => {
      if (mounted) setGithubStats(github);
    });
    const unsubscribe = subscribeToSiteStats(
      (site) => {
        if (!mounted) return;
        setSiteStats(site);
        setLoading(false);
      },
      () => {
        if (!mounted) return;
        setStatsError(true);
        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const totals = useMemo(() => ({
    pageviews: sumMetric(siteStats, 'pageviews'),
    visitors: sumMetric(siteStats, 'visitors'),
    sessions: sumMetric(siteStats, 'sessions'),
  }), [siteStats]);

  const topPages = useMemo(() => aggregateMap(siteStats, 'pages'), [siteStats]);
  const topBrowsers = useMemo(() => aggregateMap(siteStats, 'browsers'), [siteStats]);
  const topDevices = useMemo(() => aggregateMap(siteStats, 'devices'), [siteStats]);
  const topOperatingSystems = useMemo(() => aggregateMap(siteStats, 'operatingSystems'), [siteStats]);

  return (
    <div className="w-full py-4 md:py-8">
      <Container className="max-w-[1280px]">
        <div className="mb-6 md:mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h1 className="text-neutral-900 dark:text-white text-3xl md:text-5xl font-brak font-bold tracking-tight">
              {locale === 'id' ? 'Statistik Situs' : 'Site Statistics'}
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              {locale === 'id' ? 'Data Firestore' : 'Firestore data'}
            </span>
          </div>
          <p className="text-neutral-600 dark:text-neutral-400 text-sm md:text-base">
            {locale === 'id'
              ? 'Ringkasan kunjungan berdasarkan event page-view yang dikumpulkan situs ini.'
              : 'Visit summary based on page-view events collected by this site.'}
          </p>
        </div>

        {clientInfo.device !== 'Unknown' && (
          <div className="mb-8 rounded-2xl border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-[#121624] px-4 py-3 text-xs text-neutral-700 dark:text-neutral-300 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-medium">
              <FiActivity className="text-primary h-4 w-4" />
              <span>
                {locale === 'id' ? 'Perangkat saat ini:' : 'Current device:'}{' '}
                <strong className="text-neutral-900 dark:text-white">{clientInfo.browser} ({clientInfo.os})</strong>{' '}
                <span>{clientInfo.device} ({clientInfo.screen})</span>
              </span>
            </div>
            <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">Timezone: {clientInfo.timezone}</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border-2 border-dashed border-neutral-300 dark:border-white/15 p-10 text-center" role="status">
            <p className="font-medium text-neutral-600 dark:text-neutral-400">
              {locale === 'id' ? 'Memuat statistik pengunjung...' : 'Loading visitor statistics...'}
            </p>
          </div>
        ) : statsError ? (
          <div className="rounded-2xl border-2 border-rose-300/80 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-950/20 p-6 text-rose-900 dark:text-rose-100" role="alert">
            <p className="font-bold">{locale === 'id' ? 'Statistik tidak dapat dimuat.' : 'Statistics could not be loaded.'}</p>
            <p className="mt-1 text-sm">{locale === 'id' ? 'Periksa koneksi Firebase dan security rules.' : 'Check the Firebase connection and security rules.'}</p>
          </div>
        ) : siteStats.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-neutral-300 dark:border-white/15 p-10 text-center" role="status">
            <p className="font-bold text-neutral-800 dark:text-neutral-200">{locale === 'id' ? 'Belum ada data pengunjung.' : 'No visitor data yet.'}</p>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{locale === 'id' ? 'Data akan muncul setelah kunjungan pertama tercatat di Firestore. Statistik ini bersifat estimasi client-side.' : 'Data will appear after the first visit is recorded in Firestore. These metrics are client-side estimates.'}</p>
          </div>
        ) : (
          <>
            <MetricCards locale={locale} totals={totals} />
            <TrafficChart locale={locale} rows={siteStats} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mt-6 md:mt-8">
              <BreakdownCard title={locale === 'id' ? 'Halaman populer' : 'Popular pages'} items={topPages} />
              <BreakdownCard title={locale === 'id' ? 'Browser' : 'Browsers'} items={topBrowsers} />
              <BreakdownCard title={locale === 'id' ? 'Perangkat' : 'Devices'} items={topDevices} />
              <BreakdownCard title={locale === 'id' ? 'Sistem operasi' : 'Operating systems'} items={topOperatingSystems} />
            </div>
          </>
        )}

        <div className="mt-8 md:mt-10">
          {githubStats ? <GitHubCard locale={locale} stats={githubStats} /> : (
            <div className="rounded-2xl border border-amber-300/80 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-950/20 p-5 text-sm text-amber-900 dark:text-amber-100" role="status">
              {locale === 'id' ? 'Profil GitHub belum dapat dimuat.' : 'GitHub profile is not available yet.'}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}

function MetricCards({ locale, totals }: { locale: string; totals: { pageviews: number; visitors: number; sessions: number } }) {
  const items = [
    [locale === 'id' ? 'Pageviews' : 'Pageviews', totals.pageviews],
    [locale === 'id' ? 'Pengunjung tercatat' : 'Recorded visitors', totals.visitors],
    [locale === 'id' ? 'Sesi' : 'Sessions', totals.sessions],
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-3xl border-2 border-neutral-300/80 dark:border-white/10 bg-white dark:bg-[#121622] p-5 shadow-[5px_5px_0px_0px_rgba(99,102,241,0.2)]">
          <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">{label}</p>
          <p className="mt-2 text-3xl font-brak font-bold text-neutral-900 dark:text-white">{Number(value).toLocaleString(locale === 'id' ? 'id-ID' : 'en-US')}</p>
        </div>
      ))}
    </div>
  );
}

function TrafficChart({ locale, rows }: { locale: string; rows: SiteDailyStats[] }) {
  const width = 900;
  const height = 280;
  const padding = { top: 24, right: 24, bottom: 44, left: 48 };
  const max = Math.max(1, ...rows.flatMap((row) => [row.pageviews || 0, row.visitors || 0, row.sessions || 0]));
  const x = (index: number) => padding.left + (index / Math.max(1, rows.length - 1)) * (width - padding.left - padding.right);
  const y = (value: number) => height - padding.bottom - (value / max) * (height - padding.top - padding.bottom);
  const line = (key: 'pageviews' | 'visitors' | 'sessions') => rows.map((row, index) => `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(row[key] || 0)}`).join(' ');

  return (
    <section className="mt-6 md:mt-8 rounded-3xl border-2 border-neutral-300/80 dark:border-white/10 bg-white dark:bg-[#101420] p-5 md:p-8 shadow-[6px_6px_0px_0px_rgba(99,102,241,0.25)]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-neutral-900 dark:text-white">{locale === 'id' ? 'Tren pengunjung' : 'Visitor trend'}</h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">{locale === 'id' ? `${rows.length} hari data dari Firestore.` : `${rows.length} day${rows.length === 1 ? '' : 's'} of Firestore data.`}</p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
          <Legend color="#6366f1" label="Pageviews" />
          <Legend color="#10b981" label={locale === 'id' ? 'Pengunjung' : 'Visitors'} />
          <Legend color="#f59e0b" label={locale === 'id' ? 'Sesi' : 'Sessions'} />
        </div>
      </div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[640px] w-full h-auto" role="img" aria-label={locale === 'id' ? 'Grafik pageviews, pengunjung, dan sesi' : 'Pageviews, visitors, and sessions chart'}>
          {[0, 0.25, 0.5, 0.75, 1].map((fraction) => (
            <line key={fraction} x1={padding.left} x2={width - padding.right} y1={y(max * fraction)} y2={y(max * fraction)} stroke="currentColor" className="text-neutral-200 dark:text-white/10" strokeWidth="1" />
          ))}
          {(['pageviews', 'visitors', 'sessions'] as const).map((key) => (
            <g key={key}>
              <path d={line(key)} fill="none" stroke={key === 'pageviews' ? '#6366f1' : key === 'visitors' ? '#10b981' : '#f59e0b'} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              {rows.map((row, index) => (
                <circle key={`${key}-${row.id}`} cx={x(index)} cy={y(row[key] || 0)} r="6" fill={key === 'pageviews' ? '#6366f1' : key === 'visitors' ? '#10b981' : '#f59e0b'} stroke="#101420" strokeWidth="2">
                  <title>{`${row.date}: ${row[key] || 0} ${key}`}</title>
                </circle>
              ))}
            </g>
          ))}
          {rows.map((row, index) => <text key={row.id} x={x(index)} y={height - 14} textAnchor="middle" className="fill-neutral-500 dark:fill-neutral-400 text-[11px]">{row.date.slice(5)}</text>)}
        </svg>
      </div>
      {rows.length === 1 && (
        <p className="mt-3 text-center text-xs text-neutral-500 dark:text-neutral-400">
          {locale === 'id' ? 'Garis tren akan terlihat setelah data dari hari berikutnya masuk.' : 'The trend line will appear after another day is recorded.'}
        </p>
      )}
    </section>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />{label}</span>;
}

function BreakdownCard({ title, items }: { title: string; items: [string, number][] }) {
  const max = Math.max(1, ...items.map(([, value]) => value));
  return (
    <section className="rounded-3xl border-2 border-neutral-300/80 dark:border-white/10 bg-white dark:bg-[#121622] p-5 md:p-6 shadow-[5px_5px_0px_0px_rgba(99,102,241,0.2)]">
      <h2 className="mb-5 text-lg font-bold text-neutral-900 dark:text-white">{title}</h2>
      {items.length === 0 ? <p className="text-sm text-neutral-500 dark:text-neutral-400">No data yet.</p> : (
        <div className="space-y-4">
          {items.map(([label, value]) => (
            <div key={label}>
              <div className="flex justify-between gap-3 text-sm"><span className="truncate text-neutral-700 dark:text-neutral-300">{label}</span><span className="font-bold text-neutral-900 dark:text-white">{value.toLocaleString()}</span></div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, (value / max) * 100)}%` }} /></div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function GitHubCard({ locale, stats }: { locale: string; stats: GitHubStats }) {
  return (
    <section className="rounded-3xl border-2 border-emerald-300/80 dark:border-emerald-500/20 bg-emerald-50/50 dark:bg-[#0e1a17] p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(16,185,129,0.2)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white"><FiGithub className="h-5 w-5" /></div><div><h2 className="font-brak font-bold text-lg md:text-xl text-neutral-900 dark:text-white">GitHub profile, @greedykid</h2><p className="text-xs text-neutral-600 dark:text-neutral-400">{locale === 'id' ? 'Data profil publik.' : 'Public profile data.'}</p></div></div>
        <a href="https://github.com/greedykid" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-4 py-2 text-xs font-bold self-start sm:self-auto"><span>{locale === 'id' ? 'Buka GitHub' : 'Open GitHub'}</span><FiCheckCircle className="h-3.5 w-3.5" /></a>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">{[['Public repositories', stats.publicRepos], ['Followers', stats.followers], ['Following', stats.following], ['Member since', new Date(stats.createdAt).getFullYear()]].map(([label, value]) => <div key={label} className="rounded-2xl bg-white dark:bg-black/30 border border-emerald-200 dark:border-emerald-500/20 p-4"><p className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase">{label}</p><p className="text-2xl font-brak font-bold text-emerald-600 dark:text-emerald-400 mt-1">{value}</p></div>)}</div>
    </section>
  );
}
