'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/common/context/LanguageContext';
import { NAV, PROJECT_NAMES, pageInfo, type PageInfo } from '@/common/constant/nav';
import { PAL } from '@/motion/math';
import Logo from './Logo';
import { useShell } from './ShellContext';

/** Warna acak untuk tombol, tidak pernah sama dua kali berturut-turut. */
export function tint(e: { currentTarget: HTMLElement }) {
  const b = e.currentTarget;
  const was = Number(b.dataset.tint ?? -1);
  let n = was;
  while (n === was) n = Math.floor(Math.random() * PAL.length);
  b.dataset.tint = String(n);
  b.style.setProperty('--hb', PAL[n]);
  b.style.setProperty('--ht', n ? '#0f0f11' : '#fff');
}

function note(pathname: string, info: PageInfo, l: 0 | 1) {
  if (pathname === '/projects') return `0${Object.keys(PROJECT_NAMES).length} ${['proyek', 'projects'][l]}`;
  const parent = NAV.find((n) => n.href === info.parent)!;
  return info.nested && info.parent !== '/' && info.title !== parent.title ? info.title[l] : null;
}

const clock = () =>
  new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' });

export default function Header() {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const { open, setOpen } = useShell();
  const [time, setTime] = useState('');
  const button = useRef<HTMLButtonElement>(null);
  const was = useRef(false);
  const l = locale === 'id' ? 0 : 1;

  useEffect(() => {
    setTime(clock());
    const id = setInterval(() => setTime(clock()), 10000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (was.current && !open) button.current?.focus({ preventScroll: true });
    was.current = open;
  }, [open]);

  const info = pageInfo(pathname);
  const parent = NAV.find((n) => n.href === info.parent)!;
  const home = pathname === '/';

  return (
    <header className={`sh-header${home ? ' sh-home' : ''}`}>
      <Logo />
      <p className="sh-who">
        {home ? (
          <>
            Rizki Arbiansyah <span className="sh-mute">Web Developer &amp; IT Support</span>
          </>
        ) : (
          <>
            <span className="sh-mute">({info.parent === '/' ? info.title[l] : parent.title[l]})</span>{' '}
            {note(pathname, info, l) ?? 'Rizki Arbiansyah'}
          </>
        )}
      </p>
      <p className="sh-where">
        Jakarta, Indonesia <span className="sh-mute">{time && `${time} WIB`}</span>
      </p>
      <button
        ref={button}
        type="button"
        className="sh-btn sh-menubtn"
        data-no-flicker
        aria-expanded={open}
        aria-controls="menu"
        onPointerEnter={tint}
        onClick={() => setOpen(true)}
      >
        Menu
      </button>
    </header>
  );
}
