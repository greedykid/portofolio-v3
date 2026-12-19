'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/common/context/LanguageContext';
import type { ProjectCard } from '@/common/constant/projects';
import Split from '@/common/components/shell/Split';
import { isStill } from '@/motion/math';
import Art from './Art';
import { setFly } from './fly';

export default function ProjectList({ projects }: { projects: { id: string; card: ProjectCard }[] }) {
  const { locale } = useLanguage();
  const l = locale === 'id' ? 0 : 1;
  const t = (id: string, en: string) => (l ? en : id);
  const router = useRouter();
  const [at, setAt] = useState(0);
  const [out, setOut] = useState(false);
  // gambar proyek pertama sudah tampil, jadi sentuhan pertamanya langsung membuka
  const tapped = useRef(projects[0].id);
  const frame = useRef<HTMLAnchorElement>(null);
  const timer = useRef(0);
  const { id, card } = projects[at];

  useEffect(() => () => clearTimeout(timer.current), []);

  // isi halaman keluar dulu, lalu gambarnya terbang ke halaman detail
  const open = (e: MouseEvent, to: string, isName = false) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const touch = e.detail > 0 && !window.matchMedia('(hover: hover)').matches;
    if (isName && touch && tapped.current !== to) {
      // di layar sentuh, sentuhan pertama menampilkan gambarnya dulu
      e.preventDefault();
      tapped.current = to;
      return;
    }
    if (isStill()) return;
    e.preventDefault();
    if (out) return;
    setFly(to, frame.current!.getBoundingClientRect());
    setOut(true);
    timer.current = window.setTimeout(() => router.push(`/projects/${to}`), 340);
  };

  return (
    <section className={`pj-list sh-view${out ? ' pj-out' : ''}`}>
      <h1 className="sr-only">{t('Proyek', 'Projects')}</h1>
      <div className="sh-grid">
        <p className="sh-say pj-say">
          <Split
            text={t(
              'Tiga proyek yang saya bangun, dari coretan database sampai jadi website.',
              'Three projects I built, from the first database sketch to a working website.'
            )}
          />
        </p>
        <div className="pj-shot">
          <Link ref={frame} data-own className="pj-art" href={`/projects/${id}`} aria-label={card.name[l]} onClick={(e) => open(e, id)}>
            <Art id={id} />
          </Link>
          <dl className="sh-meta sh-fade">
            <dt>({t('Peran', 'Role')})</dt>
            <dd>{card.role[l]}</dd>
            <dt>({t('Jenis', 'Type')})</dt>
            <dd>{card.type[l]}</dd>
          </dl>
        </div>
        <div className="pj-names">
          <ul>
            {projects.map((p, i) => (
              <li key={p.id}>
                <Link
                  data-own
                  href={`/projects/${p.id}`}
                  className={i === at ? 'pj-on' : Math.abs(i - at) === 1 ? 'pj-near' : undefined}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setAt(i)}
                  onFocus={() => setAt(i)}
                  onClick={(e) => {
                    setAt(i);
                    open(e, p.id, true);
                  }}
                >
                  <i className={`sh-${p.card.mark}`} />
                  <span>
                    <Split text={p.card.name[l]} />
                  </span>
                  <em>{p.card.kind[l]}</em>
                </Link>
              </li>
            ))}
          </ul>
          <Link data-own className="sh-go sh-fade pj-open" href={`/projects/${id}`} onClick={(e) => open(e, id)}>
            {t('Baca ceritanya', 'Read the story')}
          </Link>
        </div>
      </div>
    </section>
  );
}
