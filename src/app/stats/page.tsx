'use client';

import { useState, useEffect } from 'react';
import Container from '@/common/components/elements/Container';
import { FiActivity, FiCheckCircle, FiGithub } from 'react-icons/fi';
import { useLanguage } from '@/common/context/LanguageContext';
import {
  fetchLiveGitHubStats,
  detectClientEnvironment,
  type GitHubStats,
  type ClientEnvironment,
} from '@/common/libs/analytics';

export default function StatsPage() {
  const { locale } = useLanguage();
  const [githubStats, setGithubStats] = useState<GitHubStats | null>(null);
  const [clientInfo, setClientInfo] = useState<ClientEnvironment>(() => detectClientEnvironment());

  useEffect(() => {
    setClientInfo(detectClientEnvironment());
    let isMounted = true;
    fetchLiveGitHubStats('greedykid').then((data) => {
      if (isMounted) setGithubStats(data);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="w-full py-4 md:py-8">
      <Container className="max-w-[1280px]">
        <div className="mb-6 md:mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h1 className="text-neutral-900 dark:text-white text-3xl md:text-5xl font-brak font-bold tracking-tight">
              {locale === 'id' ? 'Statistik Situs' : 'Site Statistics'}
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              {locale === 'id' ? 'Data publik' : 'Public data'}
            </span>
          </div>
          <p className="text-neutral-600 dark:text-neutral-400 text-sm md:text-base">
            {locale === 'id'
              ? 'Data publik profil GitHub dan informasi perangkat saat ini.'
              : 'Public GitHub profile data and current device information.'}
          </p>
        </div>

        {clientInfo.device !== 'Unknown' && (
          <div className="mb-8 rounded-2xl border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-[#121624] px-4 py-3 text-xs text-neutral-700 dark:text-neutral-300 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-medium">
              <FiActivity className="text-primary h-4 w-4" />
              <span>
                {locale === 'id' ? 'Perangkat saat ini:' : 'Current device:'}{' '}
                <strong className="text-neutral-900 dark:text-white">
                  {clientInfo.browser} ({clientInfo.os})
                </strong>{' '}
                <span>{clientInfo.device} ({clientInfo.screen})</span>
              </span>
            </div>
            <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
              Timezone: {clientInfo.timezone}
            </span>
          </div>
        )}

        {githubStats ? (
          <div className="rounded-3xl border-2 border-emerald-300/80 dark:border-emerald-500/20 bg-emerald-50/50 dark:bg-[#0e1a17] p-6 md:p-8 shadow-[6px_6px_0px_0px_rgba(16,185,129,0.2)] dark:shadow-[6px_6px_0px_0px_rgba(16,185,129,0.25)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md">
                  <FiGithub className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-brak font-bold text-lg md:text-xl text-neutral-900 dark:text-white">
                    GitHub profile, @greedykid
                  </h2>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    {locale === 'id' ? 'Diambil langsung dari GitHub REST API.' : 'Fetched directly from the GitHub REST API.'}
                  </p>
                </div>
              </div>
              <a
                href="https://github.com/greedykid"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-4 py-2 text-xs font-bold shadow-sm hover:bg-emerald-700 transition-colors self-start sm:self-auto"
              >
                <span>{locale === 'id' ? 'Buka GitHub' : 'Open GitHub'}</span>
                <FiCheckCircle className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                ['Public repositories', githubStats.publicRepos],
                ['Followers', githubStats.followers],
                ['Following', githubStats.following],
                ['Member since', new Date(githubStats.createdAt).getFullYear()],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-white dark:bg-black/30 border border-emerald-200 dark:border-emerald-500/20 p-4">
                  <p className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase">{label}</p>
                  <p className="text-2xl font-brak font-bold text-emerald-600 dark:text-emerald-400 mt-1">{value}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-amber-300/80 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-950/20 p-5 text-sm text-amber-900 dark:text-amber-100" role="status">
            <p className="font-bold">{locale === 'id' ? 'Data GitHub belum dapat dimuat.' : 'GitHub data is not available yet.'}</p>
            <p className="mt-1">{locale === 'id' ? 'Periksa koneksi lalu muat ulang halaman.' : 'Check the connection and reload the page.'}</p>
          </div>
        )}
      </Container>
    </div>
  );
}
