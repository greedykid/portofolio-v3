'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage, type Locale } from '@/common/context/LanguageContext';
import { MORE, NAV, pageInfo } from '@/common/constant/nav';
import { PROFILE, SOCIAL_MEDIA } from '@/common/constant/data';
import { PAL } from '@/motion/math';
import { tint } from './Header';
import { useShell } from './ShellContext';

const WAVE = [PAL[2], PAL[0], PAL[3], PAL[5], PAL[1]];

/** Huruf melompat bergiliran dengan warna, sekali tiap kali disentuh. */
function wave(a: HTMLElement) {
  const s = a.querySelector('.sh-letters');
  if (!s) return;
  s.classList.remove('sh-wave');
  void (s as HTMLElement).offsetWidth;
  s.classList.add('sh-wave');
}

export default function Menu() {
  const pathname = usePathname();
  const { locale, setLocale } = useLanguage();
  const { open, setOpen } = useShell();
  const close = useRef<HTMLButtonElement>(null);
  const t = (id: string, en: string) => (locale === 'id' ? id : en);
  const active = pageInfo(pathname).parent;

  useEffect(() => {
    if (!open) return;
    close.current?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const outside = (e: MouseEvent) => !(e.target as Element).closest('.sh-menu') && setOpen(false);
    window.addEventListener('keydown', esc);
    // capture: klik yang membuka menu sudah lewat tahap ini, jadi tidak langsung menutupnya lagi
    window.addEventListener('click', outside, true);
    return () => {
      window.removeEventListener('keydown', esc);
      window.removeEventListener('click', outside, true);
    };
  }, [open, setOpen]);

  return (
    <nav id="menu" className="sh-menu" aria-label={t('Menu utama', 'Main menu')}>
      <button ref={close} type="button" className="sh-btn sh-close" onPointerEnter={tint} onClick={() => setOpen(false)}>
        {t('Tutup', 'Close')}
      </button>
      <ul className="sh-big">
        {NAV.map((n, i) => {
          const label = t(n.title[0], n.title[1]);
          return (
            <li key={n.href} style={{ '--i': i } as CSSProperties}>
              <Link
                href={n.href}
                aria-label={label}
                aria-current={active === n.href && (n.href !== '/' || pathname === '/') ? 'page' : undefined}
                onClick={() => pathname === n.href && setOpen(false)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && wave(e.currentTarget)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && wave(e.currentTarget)}
              >
                <i className={`sh-n${i}`} />
                <span className="sh-letters" aria-hidden="true">
                  {[...label].map((c, k) => (
                    <span key={k} style={{ '--k': k, '--c': WAVE[(k + i) % 5] } as CSSProperties}>
                      {c === ' ' ? '\u00a0' : c}
                    </span>
                  ))}
                </span>
                <em aria-hidden="true">0{i + 1}</em>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="sh-foot">
        <div className="sh-more" style={{ '--i': 0 } as CSSProperties}>
          <h2>{t('Lainnya', 'More')}</h2>
          <p>
            {MORE.map((m) => (
              <Link key={m.href} href={m.href} aria-current={pathname === m.href ? 'page' : undefined} onClick={() => pathname === m.href && setOpen(false)}>
                {t(m.title[0], m.title[1])}
              </Link>
            ))}
          </p>
        </div>
        <div style={{ '--i': 1 } as CSSProperties}>
          <h2>{t('Bahasa', 'Language')}</h2>
          {(['id', 'en'] as Locale[]).map((v, i) => (
            <span key={v}>
              {i > 0 && ' / '}
              <button type="button" aria-pressed={locale === v} aria-label={v === 'id' ? 'Bahasa Indonesia' : 'English'} onClick={() => setLocale(v)}>
                {v.toUpperCase()}
              </button>
            </span>
          ))}
        </div>
        <div style={{ '--i': 2 } as CSSProperties}>
          <h2>{t('Saya juga di', 'Find me on')}</h2>
          <a href={SOCIAL_MEDIA.github}>GitHub</a>, <a href={SOCIAL_MEDIA.linkedin}>LinkedIn</a>
        </div>
        <div className="sh-mail" style={{ '--i': 3 } as CSSProperties}>
          <h2>{t('Kirim email', 'Write to me')}</h2>
          <a href={SOCIAL_MEDIA.email}>{PROFILE.email}</a>
        </div>
      </div>
    </nav>
  );
}
