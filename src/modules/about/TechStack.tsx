'use client';

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/common/context/LanguageContext';
import { PROJECT_NAMES } from '@/common/constant/nav';
import { TECH } from '@/common/constant/tech';
import { PAL } from '@/motion/math';
import Split from '@/common/components/shell/Split';

const MARK: Record<string, string> = { 'berkah-mulia': 's4', gegares: 's2', portofolio: 's0' };

export default function TechStack() {
  const { locale } = useLanguage();
  const l = locale === 'id' ? 0 : 1;
  const [at, setAt] = useState(0);
  const tech = TECH[at];

  return (
    <div className="ab-tech sh-grid">
      <div className="ab-all">
        <h2 className="sh-lab">{l ? '(What I build with)' : '(Yang saya pakai untuk bikin website)'}</h2>
        <div className="ab-names">
          {TECH.map((t, i) => (
            <button
              key={t.name}
              type="button"
              aria-pressed={i === at}
              style={{ '--tc': PAL[i % 6] } as CSSProperties}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setAt(i)}
              onFocus={() => setAt(i)}
              onClick={() => setAt(i)}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>
      <div className="ab-note" aria-live="polite">
        <p key={at + locale}>
          <Split text={tech.note[l]} />
        </p>
        <div className="ab-used">
          {tech.projects.map((id) => (
            <Link key={id} href={`/projects/${id}`}>
              <i className={`sh-${MARK[id]}`} />
              {PROJECT_NAMES[id][l]}
            </Link>
          ))}
        </div>
      </div>
      <div className="ab-desk">
        <Link className="sh-go" href="/setup">
          {l ? 'See my desk' : 'Lihat meja kerja saya'}
        </Link>
      </div>
    </div>
  );
}
