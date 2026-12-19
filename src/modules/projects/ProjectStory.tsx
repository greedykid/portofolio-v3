'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/common/context/LanguageContext';
import type { Project, ProjectCard } from '@/common/constant/projects';
import Split from '@/common/components/shell/Split';
import { clamp, isStill } from '@/motion/math';
import Art from './Art';
import Erd from './Erd';
import { takeFly } from './fly';

interface Props {
  project: Project;
  no: number;
  total: number;
  next: { id: string; card: ProjectCard };
}

const LABELS = [
  ['Ini apa?', 'What is it?'],
  ['Kenapa dibuat?', 'Why build it?'],
  ['Bagian saya', 'My part'],
] as const;

export default function ProjectStory({ project, no, total, next }: Props) {
  const { locale } = useLanguage();
  const l = locale === 'id' ? 0 : 1;
  const t = (id: string, en: string) => (l ? en : id);
  const root = useRef<HTMLElement>(null);
  const [blk, setBlk] = useState(0);
  const { card, caseStudy: study } = project;

  // gambar melanjutkan gerakan dari daftar proyek
  useEffect(() => {
    const art = root.current!.querySelector('.pj-art')!;
    const r = takeFly(project.id);
    if (!r || isStill()) return;
    const n = art.getBoundingClientRect();
    art.animate(
      [
        { transform: `translate(${r.left - n.left}px,${r.top - n.top}px) scale(${r.width / n.width},${r.height / n.height})`, transformOrigin: '0 0' },
        { transform: 'none', transformOrigin: '0 0' },
      ],
      { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }
    );
  }, [project.id]);

  // teks berganti mengikuti gulir, dan rantai gambar berayun mengikuti kecepatannya
  useEffect(() => {
    const sec = root.current!;
    const sc = document.getElementById('scroll')!;
    const links = [...sec.querySelectorAll<HTMLElement>('.pj-lk')];
    const swing = links.map(() => ({ a: 0, v: 0 }));
    const still = isStill();
    let last = sc.scrollTop;
    let raf = 0;

    const mark = () => {
      const p = clamp(sc.scrollTop / Math.max(1, sec.offsetHeight - sc.clientHeight));
      setBlk(p < 0.22 ? 0 : p < 0.6 ? 1 : 2);
    };
    const frame = (time: number) => {
      const top = sc.scrollTop;
      const v = clamp((top - last) / 26, -1, 1);
      last = top;
      let dx = 0;
      links.forEach((el, i) => {
        if (!i) return;
        const s = swing[i];
        const base = (i % 2 ? -1.6 : 1.4) + Math.sin(time / 1500 + i) * 0.5;
        const goal = base + v * (9 + i * 1.1) * (i % 2 ? 0.8 : 1) + (i > 1 ? swing[i - 1].a * 0.35 : 0);
        s.v = (s.v + (goal - s.a) * 0.022) * 0.93;
        s.a += s.v;
        el.style.transform = `translateX(${dx.toFixed(2)}px) rotate(${s.a.toFixed(3)}deg)`;
        dx -= Math.sin((s.a * Math.PI) / 180) * el.offsetHeight * 0.75;
      });
      raf = requestAnimationFrame(frame);
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !still) raf = requestAnimationFrame(frame);
    }, { root: sc });
    seen.observe(sec);
    sc.addEventListener('scroll', mark, { passive: true });
    mark();
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sc.removeEventListener('scroll', mark);
    };
  }, [project.id]);

  const site = project.demoUrl;
  const name = card.name[l];

  return (
    <>
      <section ref={root} className="pj-case sh-view">
        <div className="pj-fix sh-grid">
          <Link className="pj-all sh-fade" href="/projects">
            <span>{t('Semua proyek', 'All projects')}</span>
            <span className="sh-mute">
              0{total} {t('proyek', 'projects')}
            </span>
          </Link>
          <dl className="sh-meta sh-fade">
            <dt className="pj-no">
              (0{no} / 0{total})
            </dt>
            <dt>({t('Nama', 'Name')})</dt>
            <dd>{name}</dd>
            <dt>({t('Peran', 'Role')})</dt>
            <dd>{card.role[l]}</dd>
            <dt>({t('Jenis', 'Type')})</dt>
            <dd>{card.type[l]}</dd>
            <dt>({t('Tahun', 'Year')})</dt>
            <dd>{card.year}</dd>
            <dt>({t('Teknologi', 'Stack')})</dt>
            <dd>{card.stack}</dd>
            {site && (
              <>
                <dt>(Website)</dt>
                <dd>
                  <a href={site}>{site.replace('https://', '')}</a>
                </dd>
              </>
            )}
            {project.githubUrl && (
              <>
                <dt>({t('Kode', 'Code')})</dt>
                <dd>
                  <a href={project.githubUrl}>GitHub</a>
                </dd>
              </>
            )}
          </dl>
          <div className="pj-txts">
            {card.story.map((s, i) => (
              <div key={i} className={`pj-blk${i === blk ? ' pj-on' : ''}`}>
                <p className="sh-lab">
                  <Split text={`(${LABELS[i][l]})`} />
                </p>
                <p>
                  <Split text={s[l]} />
                </p>
              </div>
            ))}
          </div>
          <h1 className="pj-title">
            <Split text={name} />
          </h1>
        </div>
        <div className="pj-chain">
          <div className="pj-lk">
            <div className="pj-art">
              <Art id={project.id} />
            </div>
          </div>
          {card.images.map((im, i) => (
            <div key={i} className="pj-lk">
              {im === 'erd' ? (
                <Erd label={t('Diagram relasi entitas: Users, Orders, Order Items, Products, Categories', 'Entity relationship diagram: Users, Orders, Order Items, Products, Categories')} />
              ) : (
                <Image src={im.src} width={im.w} height={im.h} sizes="(max-width: 820px) 78vw, 26vw" alt={`${t('Tangkapan layar', 'Screenshot of')} ${name} ${i + 1}`} priority={i === 0} draggable={false} />
              )}
            </div>
          ))}
          <div className="pj-lk pj-nx">
            <Link href={`/projects/${next.id}`} style={{ background: next.card.color }}>
              <span>
                <small>{t('Lanjut ke', 'Up next')}</small>
                {next.card.name[l]}
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="pj-study sh-view" lang="id">
        <h2 className="pj-h2">{t('Cerita lengkapnya', 'The full story')}</h2>
        {l === 1 && (
          <p className="sh-mute" lang="en">
            This part is in Indonesian.
          </p>
        )}
        <Row label="Ringkasan">
          <p className="sh-say">{study.overview}</p>
        </Row>
        <Row label="Latar belakang">
          <p>{study.background}</p>
        </Row>
        <Row label="Peran dan waktu">
          <p>
            {study.role}, {study.category}
            <br />
            {study.timeline}
          </p>
        </Row>
        <Row label="Yang dihasilkan">
          <List items={study.deliverables} />
        </Row>
        <Row label="Arsitektur">
          {study.architecture.map((a) => (
            <div key={a.title} className="pj-part">
              <h3>{a.title}</h3>
              <p>{a.description}</p>
              <List items={a.points} />
            </div>
          ))}
        </Row>
        <Row label="Fitur utama">
          <div className="pj-two">
            {study.features.map((f) => (
              <div key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.description}</p>
              </div>
            ))}
          </div>
        </Row>
        <Row label="Perancangan sistem">
          <List items={study.systemDesign} />
        </Row>
        <Row label="Yang saya pelajari">
          <List items={study.learnings} />
        </Row>
        <Link className="sh-next" href={`/projects/${next.id}`} lang={locale}>
          <span className="sh-mute">{t('Lanjut ke', 'Up next')}</span>
          <b>
            <i className={`sh-${next.card.mark}`} />
            <span>{next.card.name[l]}</span>
          </b>
        </Link>
      </section>
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="pj-row sh-grid">
      <h3 className="sh-lab">({label})</h3>
      <div>{children}</div>
    </div>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="sh-ul">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}
