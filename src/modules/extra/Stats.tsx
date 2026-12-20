'use client';

import { useEffect, useState } from 'react';
import { detectClientEnvironment, fetchRepos, subscribeToSiteStats, type ClientEnvironment, type Repo, type SiteDailyStats } from '@/common/libs/analytics';
import { useLanguage } from '@/common/context/LanguageContext';
import { dayKey } from '@/common/libs/visits';
import Go from '@/common/components/shell/Go';
import Calendar from './Calendar';
import Page from './Page';
import Repos from './Repos';
import Wall from './Wall';
import { count, day, label } from './statsText';

export default function Stats() {
  const { locale } = useLanguage();
  const en = locale !== 'id';
  const t = (id: string, eng: string) => (en ? eng : id);
  const [rows, setRows] = useState<SiteDailyStats[]>([]);
  const [load, setLoad] = useState<'wait' | 'ok' | 'fail'>('wait');
  const [again, setAgain] = useState(0);
  const [repos, setRepos] = useState<Repo[] | null | undefined>(undefined);
  const [me, setMe] = useState<ClientEnvironment | null>(null);

  useEffect(() => {
    const env = detectClientEnvironment();
    setMe(env.device === 'Unknown' ? null : env);
    let on = true;
    fetchRepos().then((r) => on && setRepos(r));
    return () => {
      on = false;
    };
  }, []);

  useEffect(() => {
    let on = true;
    const off = subscribeToSiteStats(
      (r) => {
        if (!on) return;
        setRows(r);
        setLoad('ok');
      },
      () => on && setLoad((was) => (was === 'ok' ? was : 'fail'))
    );
    return () => {
      on = false;
      off();
    };
  }, [again]);

  const ok = load === 'ok' && rows.length > 0;
  const sum = (key: 'pageviews' | 'visitors') => rows.reduce((n, r) => n + r[key], 0);
  const since = ok ? day(rows[0].date, en, { day: 'numeric', month: 'long', ...(rows[0].date.startsWith(dayKey().slice(0, 4)) ? {} : { year: 'numeric' }) }) : '';

  return (
    <Page
      title={t('Statistik', 'Stats')}
      intro={t('Siapa saja yang mampir ke sini, dihitung per hari tanpa menyimpan data pribadi.', 'How many people stop by, counted per day without keeping personal data.')}
    >
      <p className="st-big st-lead" role="status">
        {ok
          ? t(
              `Sejak ${since}, ${count(sum('pageviews'), en, 'halaman', '')} sudah dibuka oleh ${count(sum('visitors'), en, 'pengunjung', '')}.`,
              `Since ${since}, ${count(sum('visitors'), en, '', 'visitor')} opened ${count(sum('pageviews'), en, '', 'page')} here.`
            )
          : load === 'wait'
            ? t('Mengambil angkanya...', 'Fetching the numbers...')
            : load === 'fail'
              ? t('Angkanya belum bisa dimuat. Coba lagi nanti, ya.', 'The numbers can’t be loaded right now. Please try again later.')
              : t('Belum ada kunjungan yang tercatat.', 'No visits recorded yet.')}
      </p>
      {load === 'fail' && (
        <Go
          onClick={() => {
            setLoad('wait');
            setAgain(again + 1);
          }}
        >
          {t('Coba lagi', 'Try again')}
        </Go>
      )}
      {(ok || load === 'wait') && <Wall rows={ok ? rows : null} me={me} en={en} />}
      {ok && <Calendar rows={rows} en={en} />}
      {me && (
        <section className="sh-grid st-part st-two">
          <div>
            <h2 className="sh-lab">{t('Kunjunganmu sekarang', 'Your visit right now')}</h2>
            <p className="st-big">
              {t(
                `Kamu membuka halaman ini dari ${label(me.browser, en)} di ${label(me.os, en)}, lewat ${me.device === 'Mobile' ? 'HP' : label(me.device, en).toLowerCase()}.`,
                `You opened this page from ${label(me.browser, en)} on ${label(me.os, en)}, on a ${label(me.device, en).toLowerCase()}.`
              )}
            </p>
          </div>
          <p className="sh-mute">
            {t(
              'Yang dicatat cuma halaman yang dibuka, browser, sistem, dan jenis perangkatnya. Nama, lokasi, ukuran layar, dan zona waktumu tidak ikut dicatat.',
              'Only the page, browser, system and type of device are counted. Your name, location, screen size and time zone are not.'
            )}
          </p>
        </section>
      )}
      <Repos repos={repos} en={en} />
    </Page>
  );
}
