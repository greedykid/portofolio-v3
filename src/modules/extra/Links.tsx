'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PROFILE } from '@/common/constant/data';
import { SOCIAL } from '@/common/constant/social';
import { useLanguage } from '@/common/context/LanguageContext';
import Page from './Page';

const SUPPORT = 'https://saweria.co/rizkiarbi';

export default function Links() {
  const { locale } = useLanguage();
  const en = locale !== 'id';
  const t = (id: string, eng: string) => (en ? eng : id);
  const dialog = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState('');
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null);

  useEffect(() => setUrl(window.location.href), []);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(id);
  }, [copied]);

  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=12&format=png&data=${encodeURIComponent(url)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
  };
  const download = async () => {
    try {
      const blob = await (await fetch(qr)).blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'rizki-arbiansyah-qr.png';
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      window.open(qr, '_blank', 'noopener');
    }
  };

  return (
    <Page title={t('Tautan', 'Links')} intro={t('Semua tempat untuk menemukan saya, dikumpulkan di satu halaman.', 'Every place you can find me, gathered on one page.')}>
      <div className="ex-cols sh-grid">
        <div>
          <p className="sh-lab">({PROFILE.location})</p>
          <ul className="ex-big">
            <li>
              <Link href="/">{t('Lihat websitenya', 'See the website')}</Link>
            </li>
            <li>
              <a href={`mailto:${PROFILE.email}`}>{t('Kirim email', 'Send an email')}</a>
            </li>
            <li>
              <a href={SUPPORT} target="_blank" rel="noreferrer">
                {t('Traktir kopi', 'Buy me a coffee')}
              </a>
            </li>
          </ul>
          <button
            type="button"
            className="sh-go"
            aria-haspopup="dialog"
            onClick={() => {
              setOpen(true);
              dialog.current!.showModal();
            }}
          >
            {t('Tampilkan kode QR', 'Show the QR code')}
          </button>
        </div>
        <div>
          <h2 className="sh-lab">({t('Media sosial', 'Social')})</h2>
          <ul className="ex-rows">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a href={s.href} target={s.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                  <span>{s.label}</span>
                  <span className="sh-mute">{s.href.replace(/^(https?:\/\/(www\.)?|mailto:)/, '').replace(/\/$/, '')}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <dialog ref={dialog} className="ex-qr" aria-labelledby="ex-qr-title" onClose={() => setOpen(false)} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div>
          <p className="ex-qr-top">
            <span id="ex-qr-title">{t('Pindai untuk membuka halaman ini', 'Scan to open this page')}</span>
            <button type="button" onClick={() => dialog.current!.close()}>
              {t('Tutup', 'Close')}
            </button>
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {open && <img src={qr} width={300} height={300} alt={t('Kode QR halaman tautan', 'QR code for this page')} />}
          <p className="ex-qr-go">
            <button type="button" className="sh-go" onClick={copy}>
              {copied === 'ok' ? t('Tersalin', 'Copied') : copied === 'fail' ? t('Gagal menyalin', 'Copy failed') : t('Salin alamat', 'Copy the address')}
            </button>
            <button type="button" className="sh-go" onClick={download}>
              {t('Unduh gambar', 'Download it')}
            </button>
          </p>
        </div>
      </dialog>
    </Page>
  );
}
