'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '@/common/context/LanguageContext';
import { CERTIFICATES } from '@/common/constant/certificates';
import { PAL, fitCanvas, hash, isStill, smooth } from '@/motion/math';

const LOOK = [
  ['#1236ff', '#fff', '0'],
  ['#ffb60f', '#0f0f11', '50%'],
  ['#ff9aee', '#0f0f11', '0 100% 0 0'],
  ['#05b843', '#0f0f11', '50% 50% 0 0'],
  ['#ff4420', '#0f0f11', '0'],
] as const;
const look = (i: number) => LOOK[i % LOOK.length];
const N = CERTIFICATES.length;
const image = (i: number, side: number) => `/images/certificates/${CERTIFICATES[i].number}-${side + 1}.webp`;

/** Daftar sertifikat, dengan jendela pratinjau yang bisa digeser lewat tombol atau panah. */
export default function Certificates() {
  const { locale } = useLanguage();
  const l = locale === 'id' ? 0 : 1;
  const t = (id: string, en: string) => (l ? en : id);
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const veil = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const closing = useRef(false);
  const [at, setAt] = useState(0);
  const [side, setSide] = useState(0);
  const [open, setOpen] = useState(false);
  const c = CERTIFICATES[at];

  const go = useCallback((n: number) => {
    setAt((n + N) % N);
    setSide(0);
  }, []);

  const show = (i: number) => {
    go(i);
    setOpen(true);
    dialog.current!.showModal();
    title.current!.focus();
    if (!isStill())
      dialog.current!.animate(
        [{ transform: 'translateY(70px) rotate(-1.6deg)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
  };
  const shut = () => {
    const d = dialog.current!;
    if (!d.open || closing.current) return;
    if (isStill()) return d.close();
    closing.current = true;
    d.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(40px) rotate(1deg)', opacity: 0 }], { duration: 220, easing: 'ease-in' }).onfinish = () => {
      closing.current = false;
      d.close();
    };
  };

  // tirai piksel tiap kali gambarnya berganti, sambil memuat gambar tetangganya
  useEffect(() => {
    if (!open) return;
    for (const k of [1, N - 1]) {
      const i = (at + k) % N;
      if (CERTIFICATES[i].pdf) new Image().src = image(i, 0);
    }
    if (CERTIFICATES[at].pdf) new Image().src = image(at, 1);
    if (isStill()) return;
    const S = 22;
    const cover = veil.current!;
    let raf = 0;
    let t0 = 0;
    const frame = (now: number) => {
      t0 ||= now;
      const { x, w, h } = fitCanvas(cover);
      const q = (now - t0) / 620;
      const nx = Math.ceil(w / S);
      const ny = Math.ceil(h / S);
      x.clearRect(0, 0, w, h);
      if (q >= 1) return;
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const o = smooth(q) * 1.5 - ((i / nx) * 0.6 + (j / ny) * 0.4) - hash(i + at * 9, j) * 0.35;
          if (o > 0.15) continue;
          const z = o > 0 ? S * (1 - o / 0.15) : S;
          x.fillStyle = o > -0.22 ? PAL[Math.floor(hash(i, j + at) * 6)] : '#f4f3ee';
          x.fillRect(i * S + (S - z) / 2, j * S + (S - z) / 2, z + 0.4, z + 0.4);
        }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [at, side, open]);

  return (
    <>
      <ul ref={list} className="ab-rows">
        {CERTIFICATES.map((x, i) => (
          <li key={x.number}>
            <button type="button" aria-haspopup="dialog" style={{ '--sc': look(i)[0], '--sr': look(i)[2] } as CSSProperties} onClick={() => show(i)}>
              <span>{x.title}</span>
              <span>{x.year}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="ab-cert"
        aria-labelledby="ab-cert-title"
        style={{ '--sc': look(at)[0], '--sf': look(at)[1] } as CSSProperties}
        onCancel={(e) => {
          e.preventDefault();
          shut();
        }}
        onClose={() => {
          setOpen(false);
          list.current?.querySelectorAll('button')[at]?.focus({ preventScroll: true });
        }}
        onClick={(e) => e.target === e.currentTarget && shut()}
        onKeyDown={(e) => {
          const v = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (!v) return;
          e.preventDefault();
          go(at + v);
          title.current!.focus();
        }}
      >
        <div className={`ab-im${c.pdf ? ' ab-has' : ''}`}>
          <i style={{ background: look(at + 1)[0], borderRadius: look(at + 1)[2] }} />
          <i style={{ background: look(at + 3)[0], borderRadius: look(at + 3)[2] }} />
          {c.pdf ? (
            open && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image(at, side)} width={910} height={1287} alt={`${t('Sertifikat', 'Certificate:')} ${c.title}${side ? t(', halaman materi', ', course outline') : ''}`} />
            )
          ) : (
            <>
              <em>No. {c.number}</em>
              <b>{c.year}</b>
            </>
          )}
          <canvas ref={veil} aria-hidden="true" />
        </div>
        <div className="ab-in">
          <div className="ab-tp">
            <span className="sh-mute">
              (0{at + 1} / 0{N})
            </span>
            <button type="button" onClick={shut}>
              {t('Tutup', 'Close')}
            </button>
          </div>
          <h2 ref={title} id="ab-cert-title" tabIndex={-1}>
            {c.title}
          </h2>
          <dl>
            <dt>({t('Dari', 'From')})</dt>
            <dd>Universitas Gunadarma</dd>
            <dt>({t('Nomor', 'Number')})</dt>
            <dd>{c.number}</dd>
            <dt>({c.date ? t('Tanggal', 'Date') : t('Tahun', 'Year')})</dt>
            <dd>{c.date ? c.date[l] : c.year}</dd>
          </dl>
          <div className="ab-bt">
            {c.pdf ? (
              <>
                <button className="sh-go" type="button" onClick={() => setSide(side ? 0 : 1)}>
                  {side ? t('Kembali ke sertifikatnya', 'Back to the certificate') : t('Lihat materi pelatihannya', 'See what it covered')}
                </button>
                <a className="sh-go" href={c.pdf} target="_blank" rel="noopener noreferrer">
                  {t('Buka sertifikat asli (PDF)', 'Open the original (PDF)')}
                </a>
              </>
            ) : (
              <p className="sh-mute">
                {t('Filenya belum saya unggah. Kalau perlu, minta saja lewat email.', 'I haven’t uploaded this file yet. If you need it, just email me.')}
              </p>
            )}
            <div className="ab-nv">
              <button type="button" onClick={() => go(at - 1)}>
                {t('Sebelumnya', 'Previous')}
              </button>
              <button type="button" onClick={() => go(at + 1)}>
                {t('Berikutnya', 'Next')}
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
