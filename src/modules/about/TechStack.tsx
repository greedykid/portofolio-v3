'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/common/context/LanguageContext';
import { PROJECT_NAMES } from '@/common/constant/nav';
import { TECH, TECH_GROUPS } from '@/common/constant/tech';
import Split from '@/common/components/shell/Split';
import LogoFill, { type Lit } from './LogoFill';

const MARK: Record<string, string> = { 'berkah-mulia': 's4', gegares: 's2', portofolio: 's0' };
const START = [0.2, 0.3] as const;

/**
 * Papan logo. Sorotan hilang begitu kursor keluar; klik atau ketukan menguncinya supaya
 * link proyek di panel sebelah bisa dituju tanpa berganti saat kursor melewati logo lain.
 */
export default function TechStack() {
  const { locale } = useLanguage();
  const l = locale === 'id' ? 0 : 1;
  const t = (id: string, en: string) => (l ? en : id);
  const [hover, setHover] = useState(-1);
  const [pin, setPin] = useState(-1);
  const [from, setFrom] = useState<Lit['from']>(START);
  const [lit, setLit] = useState<Lit>({ at: -1, from: START });
  const [said, setSaid] = useState(-1);
  const at = hover >= 0 ? hover : pin;
  const tech = said < 0 ? null : TECH[said];

  useEffect(() => {
    setLit({ at, from });
    if (at >= 0) return setSaid(at);
    // jeda sebentar supaya teksnya tidak berkedip saat kursor lewat di sela dua petak
    const wait = setTimeout(() => setSaid(-1), 160);
    return () => clearTimeout(wait);
  }, [at, from]);

  useEffect(() => {
    if (pin < 0) return;
    const out = (e: Event) => !(e.target as Element).closest?.('.ab-logo, .ab-now') && setPin(-1);
    document.addEventListener('click', out);
    return () => document.removeEventListener('click', out);
  }, [pin]);

  const aim = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setFrom(e.clientX || e.clientY ? [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] : START);
  };

  return (
    <div className="ab-tech sh-grid">
      <div className="ab-wall">
        <LogoFill lit={lit} />
        {TECH_GROUPS.map((g, n) => (
          <div key={g.title[0]}>
            <h2 className="sh-lab">{g.title[l]}</h2>
            <ul>
              {g.items.map((x) => {
                const i = TECH.indexOf(x);
                return (
                  <li key={x.name}>
                    <button
                      type="button"
                      className={`ab-logo${i === at ? ' ab-lit' : ''}`}
                      aria-pressed={i === pin}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== 'mouse') return;
                        aim(e);
                        setHover(i);
                      }}
                      onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(-1)}
                      onFocus={(e) => {
                        if (!e.currentTarget.matches(':focus-visible')) return;
                        setFrom(START);
                        setHover(i);
                      }}
                      onBlur={() => setHover(-1)}
                      onClick={(e) => {
                        if (at !== i) aim(e);
                        setPin(pin === i ? -1 : i);
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/images/tech/${x.logo}`} width={58} height={58} alt="" loading="lazy" draggable={false} />
                      <span>{x.name}</span>
                    </button>
                  </li>
                );
              })}
              {n === TECH_GROUPS.length - 1 && (
                <li className="ab-desk">
                  <Link href="/setup">{t('Lihat meja kerja saya', 'See my desk')}</Link>
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>
      <div className="ab-now" aria-live="polite">
        <p className="sh-lab">{tech ? t('(Yang lagi dipilih)', '(Currently picked)') : t('(Semua yang saya pakai)', '(Everything I use)')}</p>
        <div key={`${said}${locale}`}>
          <h3>
            <Split text={tech ? tech.name : `${TECH.length} ${t('alat', 'tools')}`} />
          </h3>
          {tech ? (
            <p>
              <Split text={tech.note[l]} />
            </p>
          ) : (
            <>
              <p className="ab-mouse">
                <Split text={t('Arahkan kursor ke salah satu logo untuk lihat saya pakai buat apa.', 'Hover over a logo to see what I use it for.')} />
              </p>
              <p className="ab-touch">
                <Split text={t('Ketuk salah satu logo untuk lihat saya pakai buat apa.', 'Tap a logo to see what I use it for.')} />
              </p>
            </>
          )}
        </div>
        {tech && tech.projects.length > 0 && (
          <div className="ab-used">
            <p className="sh-lab">{t('(Dipakai di)', '(Used in)')}</p>
            {tech.projects.map((id) => (
              <Link key={id} href={`/projects/${id}`}>
                <i className={`sh-${MARK[id]}`} />
                {PROJECT_NAMES[id][l]}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
