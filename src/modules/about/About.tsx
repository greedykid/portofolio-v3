'use client';

import { useState, type CSSProperties } from 'react';
import { useLanguage } from '@/common/context/LanguageContext';
import { ABOUT_ME, SKILLS } from '@/common/constant/skills';
import Split from '@/common/components/shell/Split';
import Certificates from './Certificates';
import TechStack from './TechStack';
import Wave from './Wave';

export default function About({ year }: { year: number }) {
  const { locale } = useLanguage();
  const l = locale === 'id' ? 0 : 1;
  const t = (id: string, en: string) => (l ? en : id);
  const [hot, setHot] = useState<number | null>(null);
  const skill = hot === null ? null : SKILLS[hot];

  return (
    <section className="ab sh-view">
      <h1 className="sr-only">{t('Tentang', 'About')}</h1>
      <div className="ab-top sh-grid">
        <div className={`ab-do${skill ? ' ab-pick' : ''}`}>
          <h2 className="sh-lab">{t('(Yang bisa saya bantu)', '(What I can help with)')}</h2>
          <ul onPointerLeave={(e) => e.pointerType === 'mouse' && setHot(null)}>
            {SKILLS.map((s, i) => (
              <li key={s.mark} className={i === hot ? 'ab-on' : undefined}>
                <button
                  type="button"
                  aria-pressed={i === hot}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHot(i)}
                  onFocus={() => setHot(i)}
                  onClick={() => setHot(i)}
                >
                  <i className={`sh-${s.mark}`} />
                  {s.name[l]}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="ab-say" aria-live="polite">
          <p className="sh-lab">{skill ? `(${hot! + 1}/${SKILLS.length}) ${skill.name[l]}` : t('(Sedikit tentang saya)', '(A bit about me)')}</p>
          <p key={`${hot}${locale}`} className={skill ? 'ab-big' : undefined} style={{ '--t': skill?.tint ?? 'inherit' } as CSSProperties}>
            <Split text={skill ? skill.note[l] : ABOUT_ME[l]} />
          </p>
        </div>
      </div>
      <TechStack />
      <div className="ab-band">
        <Wave color={skill?.color ?? null} />
        <p>
          <span>{t('Geser terus, masih ada sedikit lagi', 'Keep scrolling, there’s a little more')}</span>
          <span>©{year}</span>
        </p>
      </div>
      <div className="ab-edu sh-grid">
        <div>
          <h2 className="sh-lab">{t('(Kuliah di mana)', '(Where I studied)')}</h2>
          <p className="ab-n">3.58</p>
          <p>{t('IPK akhir saya, dari 4.00', 'My final GPA, out of 4.00')}</p>
          <p className="sh-mute">
            {t('S1 Sistem Informasi di Universitas Gunadarma, dari 2022 sampai 2026', 'Information Systems at Universitas Gunadarma, from 2022 to 2026')}
          </p>
        </div>
        <div>
          <h2 className="sh-lab">{t('(Sertifikat yang saya kumpulkan)', '(Certificates along the way)')}</h2>
          <Certificates />
        </div>
      </div>
    </section>
  );
}
