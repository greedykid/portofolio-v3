'use client';

import { useLanguage } from '@/common/context/LanguageContext';
import { SOCIAL_MEDIA } from '@/common/constant/data';
import { PAL, hash } from '@/motion/math';

const CV = '/cv-rizki-arbiansyah.pdf';

// pola piksel di tepi bawah foto
const EDGE: { x: number; y: number; c: string }[] = [];
for (let j = 0; j < 5; j++)
  for (let i = 0; i < 30; i++) {
    const h = hash(i + 3, j + 60);
    if (h < (j + 0.7) / 4.6) EDGE.push({ x: i * 8, y: j * 8, c: j < 4 && h < 0.1 ? PAL[Math.floor(hash(j, i + 9) * 6)] : '#fff' });
  }

// gelombang kecil di belakang kartu
const RIPPLE: { x: number; y: number; z: number; c: string }[] = [];
for (let i = 0; i < 30; i++)
  for (let j = 0; j < 7; j++) {
    const d = (j - 3 - 1.7 * Math.sin(i * 0.32 + 1)) / 1.3;
    const I = Math.exp(-d * d);
    if (I <= hash(i, j + 20)) continue;
    const z = Math.round((3 + 4 * I) * 100) / 100;
    RIPPLE.push({ x: i * 8 + (8 - z) / 2, y: j * 8 + (8 - z) / 2, z, c: ['#fff', '#ffb60f', '#ff9aee', '#08a5e3', '#ff4420'][Math.floor(hash(j + 5, i) * 5)] });
  }

export default function CardFaces({ flipped, onFlip }: { flipped: boolean; onFlip: () => void }) {
  const { locale } = useLanguage();
  const t = (id: string, en: string) => (locale === 'id' ? id : en);
  // klik dengan kursor sudah ditangani kartunya sendiri, di sini hanya keyboard dan pembaca layar
  const byKey = (e: React.MouseEvent) => e.detail === 0 && onFlip();

  return (
    <>
      <div className="hm-face hm-front" inert={flipped}>
        <div className="hm-ins">
          <div className="hm-pic">
            <i className="hm-h1" />
            <i className="hm-h2" />
            <i className="hm-h3" />
            <i className="hm-h4" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/rizki-card.webp" alt={t('Foto Rizki Arbiansyah', 'Photo of Rizki Arbiansyah')} width={640} height={640} draggable={false} fetchPriority="high" />
            <svg viewBox="0 0 240 40" aria-hidden="true">
              {EDGE.map((p) => (
                <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width="8.3" height="8.3" fill={p.c} />
              ))}
            </svg>
            <span className="hm-marks">
              <i className="sh-s0" />
              <i className="sh-s1" />
              <i className="sh-s4" />
              <i className="sh-s3" />
            </span>
          </div>
          <div className="hm-tx">
            <b>
              Rizki <em>Arbiansyah</em>
            </b>
            <span className="hm-role">Web Developer &amp; IT Support</span>
            <div className="hm-ft">
              <span className="hm-open">{t('Siap diajak kerja', 'Ready to work')}</span>
              <button type="button" className="hm-flipbtn" onClick={byKey}>
                {t('Balik', 'Flip')}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="hm-face hm-back" inert={!flipped}>
        <div className="hm-ins">
          <svg viewBox="0 0 240 56" aria-hidden="true">
            {RIPPLE.map((p) => (
              <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={p.z} height={p.z} fill={p.c} />
            ))}
          </svg>
          <p>{t('(Cari saya di sini)', '(Find me here)')}</p>
          <a href={SOCIAL_MEDIA.email}>Email</a>
          <a href={SOCIAL_MEDIA.linkedin}>LinkedIn</a>
          <a href={SOCIAL_MEDIA.github}>GitHub</a>
          <a href={CV}>{t('Unduh CV', 'Download CV')}</a>
          <div className="hm-ft">
            <span className="hm-marks">
              <i className="sh-s0" />
              <i className="sh-s1" />
              <i className="sh-s2" />
              <i className="sh-s4" />
            </span>
            <button type="button" className="hm-flipbtn" onClick={byKey}>
              {t('Balik', 'Flip')}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
