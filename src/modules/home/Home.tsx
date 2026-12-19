'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useLanguage } from '@/common/context/LanguageContext';
import Big from '@/common/components/shell/Big';
import { focusPage } from '@/common/components/shell/focusPage';
import Split from '@/common/components/shell/Split';
import Lanyard from './Lanyard';
import Toys from './Toys';

const Intro = dynamic(() => import('./Intro'), { ssr: false });

export default function Home({ year }: { year: number }) {
  const { locale } = useLanguage();
  const t = (id: string, en: string) => (locale === 'id' ? id : en);
  const [intro, setIntro] = useState(false);
  const done = () => {
    setIntro(false);
    if (document.activeElement === document.body) focusPage();
  };
  const [live, setLive] = useState(false);
  const [toys, setToys] = useState(0);

  // penanda dipasang skrip kecil di layout sebelum halaman digambar
  useEffect(() => {
    if (document.documentElement.dataset.intro) setIntro(true);
    else setLive(true);
  }, []);

  return (
    <section className="hm sh-view">
      <Toys live={live} onCount={setToys} />
      <div className="hm-intro">
        <p className="sh-lab">
          <Split text={t('(Halo, saya Rizki)', '(Hi, I’m Rizki)')} />
        </p>
        <p>
          <Split
            text={t(
              'Saya bikin website. Kalau komputernya yang rewel, saya juga bisa betulkan.',
              'I build websites. If it’s the computer acting up, I can fix that too.'
            )}
          />
        </p>
        <div className="hm-links sh-fade">
          <Link className="sh-go" href="/projects">
            {t('Lihat karya', 'See my work')}
          </Link>
          <a className="sh-go" href="/cv-rizki-arbiansyah.pdf">
            {t('Unduh CV', 'Download CV')}
          </a>
        </div>
      </div>
      <div>
        <Big text="Web dev *& IT*" />
        <div className="sh-base sh-fade">
          <span>©{year}</span>
          <span>
            {toys
              ? t('Coba tarik kartu atau bentuknya', 'Drag the card or a shape')
              : t('Coba tarik atau klik kartunya', 'Go on, drag or click the card')}
          </span>
        </div>
      </div>
      <Lanyard live={live} />
      {intro && <Intro onReveal={() => setLive(true)} onDone={done} />}
    </section>
  );
}
