'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/common/context/LanguageContext';
import { PROFILE, SOCIAL_MEDIA } from '@/common/constant/data';
import Big from '@/common/components/shell/Big';
import Go from '@/common/components/shell/Go';
import Split from '@/common/components/shell/Split';
import ContactForm from './ContactForm';

export default function Contact({ year }: { year: number }) {
  const { locale } = useLanguage();
  const en = locale !== 'id';
  const t = (id: string, eng: string) => (en ? eng : id);
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1800);
  };

  return (
    <section className="ct sh-view">
      <div className="sh-grid">
        <p className="sh-say">
          <Split
            text={t(
              'Ada lowongan, mau dibuatkan website, atau komputernya lagi rewel? Cerita saja ke saya.',
              'Got a job opening, need a website, or a computer that’s acting up? Tell me about it.'
            )}
          />
        </p>
        <div className="ct-main">
          <a className="ct-mail" href={`mailto:${PROFILE.email}`}>
            <Split text={PROFILE.email} />
          </a>
          <div className="sh-row ct-row sh-fade">
            <Go onClick={copy} aria-live="polite" state={copied === 'ok' ? 'ok' : undefined}>
              {copied === 'ok' ? t('Sip, sudah disalin', 'Got it, copied') : copied === 'fail' ? t('Gagal menyalin', 'Copy failed') : t('Salin email', 'Copy email')}
            </Go>
            <Go href="/cv-rizki-arbiansyah.pdf">{t('Unduh CV', 'Download CV')}</Go>
          </div>
          <div className="ct-links sh-fade">
            <a href={SOCIAL_MEDIA.linkedin}>LinkedIn</a>
            <a href={SOCIAL_MEDIA.github}>GitHub</a>
            <a href={SOCIAL_MEDIA.instagram}>Instagram</a>
          </div>
          <ContactForm />
          <p className="ct-guest">
            {t('Cuma mau menyapa?', 'Just saying hi?')}{' '}
            <Link className="sh-t" href="/guestbook">
              {t('Isi buku tamu', 'Sign the guestbook')}
            </Link>
          </p>
        </div>
      </div>
      <div>
        <Big key={locale} text={t('Halo *juga*', 'Say *hello*')} />
        <div className="sh-base sh-fade">
          <span>©{year}</span>
        </div>
      </div>
    </section>
  );
}
