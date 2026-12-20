'use client';

import { useEffect, useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import Link from 'next/link';
import { createButtonFill } from '@/motion/buttonFill';

interface Look {
  /** tombol utama: blok hitam, terisi warna acak saat disorot */
  main?: boolean;
  full?: boolean;
  small?: boolean;
  /** wait: sedang mengirim, ok: berhasil */
  state?: 'wait' | 'ok';
  /** gambar di kiri atau kanan teks, pengganti kotak kecil */
  before?: ReactNode;
  after?: ReactNode;
  children: ReactNode;
}
type Props = Look & (({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>));

/** Kanvas isian piksel untuk tombol apa pun. `quiet` mengosongkannya lagi, misalnya saat tombolnya jadi terpilih. */
export function Fill({ main = false, quiet = false }: { main?: boolean; quiet?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fill = useRef<ReturnType<typeof createButtonFill>>(undefined);
  useEffect(() => {
    const c = ref.current!;
    const f = createButtonFill(c.parentElement!, c, main);
    fill.current = f;
    return f.stop;
  }, [main]);
  useEffect(() => {
    if (quiet) fill.current?.off();
  }, [quiet]);
  return <canvas ref={ref} aria-hidden="true" />;
}

/** Tombol dan link berbentuk tombol untuk seluruh situs. */
export default function Go({ main, full, small, state, before, after, children, className = '', ...rest }: Props) {
  const props = {
    className: `sh-go${main ? ' sh-go-main' : ''}${full ? ' sh-go-full' : ''}${small ? ' sh-go-sm' : ''} ${className}`.trim(),
    'data-state': state,
    'data-no-flicker': '',
  };
  const inner = (
    <>
      <Fill main={main} quiet={!!state || !!(rest as { disabled?: boolean }).disabled} />
      {before}
      <span>{children}</span>
      {after ?? (before && small ? null : <i />)}
    </>
  );
  if (rest.href === undefined)
    return (
      <button type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} {...props}>
        {inner}
      </button>
    );
  const a = rest as { href: string } & AnchorHTMLAttributes<HTMLAnchorElement>;
  return a.href.startsWith('/') && !a.href.endsWith('.pdf') ? (
    <Link {...a} {...props}>
      {inner}
    </Link>
  ) : (
    <a {...a} {...props}>
      {inner}
    </a>
  );
}

/** Dua tombol menyatu untuk maju dan mundur. */
export function PrevNext({ prev, next, onPrev, onNext, first = false, last = false }: { prev: string; next: string; onPrev: () => void; onNext: () => void; first?: boolean; last?: boolean }) {
  const arrow = (d: string) => (
    <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={d} />
    </svg>
  );
  return (
    <div className="sh-pair">
      <Go small onClick={onPrev} disabled={first} before={arrow('M16 9H3m5-5L3 9l5 5')}>
        {prev}
      </Go>
      <Go small onClick={onNext} disabled={last} after={arrow('M2 9h13m-5-5 5 5-5 5')}>
        {next}
      </Go>
    </div>
  );
}
