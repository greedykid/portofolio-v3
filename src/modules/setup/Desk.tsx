'use client';

import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { useLanguage } from '@/common/context/LanguageContext';
import { GEAR } from '@/common/constant/setup';
import { PAL, isStill } from '@/motion/math';
import Go from '@/common/components/shell/Go';
import Split from '@/common/components/shell/Split';

const ALL = GEAR.flatMap((g) => g.items);
const START = GEAR.map((_, i) => GEAR.slice(0, i).reduce((n, g) => n + g.items.length, 0));

/** Gambar meja dan daftar barang yang saling menyalakan. */
export default function Desk() {
  const { locale } = useLanguage();
  const l = locale === 'id' ? 0 : 1;
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(-1);
  const list = useRef<HTMLDivElement>(null);
  const item = ALL[at];
  const color = PAL[at % 6];

  const spotOf = (e: { target: EventTarget }) => {
    const k = (e.target as Element).closest('g')?.getAttribute('data-k');
    return k ? ALL.findIndex((a) => a.spot === k) : -1;
  };
  const fromDesk = (e: MouseEvent) => {
    const i = spotOf(e);
    if (i < 0) return;
    setAt(i);
    setOpen(i);
    setTimeout(() => list.current?.querySelectorAll('button')[i].scrollIntoView({ block: 'nearest', behavior: isStill() ? 'auto' : 'smooth' }), 60);
  };
  const hover = (e: PointerEvent) => {
    const i = spotOf(e);
    if (i >= 0 && e.pointerType === 'mouse') setAt(i);
  };
  const g = (k: string) => ({ 'data-k': k, className: item.spot === k ? 'st-on' : undefined });

  return (
    <section className="st sh-view">
      <h1 className="sr-only">{l ? 'My desk' : 'Meja kerja'}</h1>
      <div className="sh-grid">
        <div className="st-left">
          <p className="sh-say">
            <Split
              text={
                l
                  ? 'The gear and apps I use every day. Pick one, and it lights up on the desk.'
                  : 'Barang dan aplikasi yang saya pakai tiap hari. Pilih satu, nanti menyala di mejanya.'
              }
            />
          </p>
          <svg className="st-desk" viewBox="0 0 600 390" aria-hidden="true" style={{ '--c': color } as CSSProperties} onClick={fromDesk} onPointerOver={hover}>
            <path className="st-d" d="M20 330H580V342H20Z" />
            <path className="st-n" d="M62 342V390M538 342V390" />
            <g {...g('laptop')}>
              <path className="st-f" d="M42 258H126V316H42Z" />
              <path d="M30 318H138V330H30Z" />
              <path className="st-n" d="M72 318H96" />
            </g>
            <g {...g('speaker')}>
              <path className="st-f" d="M148 256H176V330H148Z" />
              <circle cx="162" cy="306" r="9" />
              <circle cx="162" cy="276" r="5" />
              <path className="st-f" d="M418 256H446V330H418Z" />
              <circle cx="432" cy="306" r="9" />
              <circle cx="432" cy="276" r="5" />
            </g>
            <g {...g('monitor')}>
              <path d="M286 240H308V322H286ZM256 322H338V330H256Z" />
              <path className="st-f" d="M190 96H404V244H190Z" />
              <path d="M200 106H394V228H200Z" style={{ fill: item.spot ? undefined : color }} />
            </g>
            <text x="297" y="167" style={{ fill: color === PAL[0] ? '#fff' : undefined }}>
              {item.spot ? '' : item.screen}
            </text>
            <g {...g('webcam')}>
              <path className="st-f" d="M278 78H316V96H278Z" />
              <circle className="st-d" cx="297" cy="87" r="4.5" />
            </g>
            <g {...g('keyboard')}>
              <path className="st-f" d="M216 306H356V328H216Z" />
              <path className="st-n" d="M224 313H348M224 320H348M236 306V328M252 306V328M268 306V328M284 306V328M300 306V328M316 306V328M332 306V328" />
            </g>
            <g {...g('mouse')}>
              <path className="st-f" d="M370 328Q370 308 386 308T402 328Z" />
              <path className="st-n" d="M386 308V317" />
            </g>
            <g {...g('pc')}>
              <path className="st-f" d="M468 152H552V330H468Z" />
              <path className="st-n" d="M480 166H540M480 176H540" />
              <circle cx="510" cy="232" r="25" />
              <circle className="st-n" cx="510" cy="232" r="9" />
              <circle className="st-d" cx="510" cy="304" r="4" />
            </g>
            <g {...g('tws')}>
              <path className="st-f" d="M486 136Q486 126 496 126H524Q534 126 534 136V152H486Z" />
              <path className="st-n" d="M486 138H534" />
            </g>
          </svg>
        </div>
        <div ref={list} className="st-right">
          {GEAR.map((group, gi) => (
            <section key={group.title[0]}>
              <h2 className="sh-lab">({group.title[l]})</h2>
              <ul className="st-list">
                {group.items.map((a, k) => {
                  const i = START[gi] + k;
                  return (
                    <li key={a.name[0]} className={`${i === at ? 'st-on' : ''}${i === open ? ' st-open' : ''}`} style={{ '--c': PAL[i % 6] } as CSSProperties}>
                      <button
                        type="button"
                        aria-expanded={i === open}
                        aria-controls={`st-${i}`}
                        onPointerEnter={(e) => e.pointerType === 'mouse' && setAt(i)}
                        onFocus={(e) => e.currentTarget.matches(':focus-visible') && setAt(i)}
                        onClick={() => {
                          setAt(i);
                          setOpen(open === i ? -1 : i);
                        }}
                      >
                        <i />
                        <span>{a.name[l]}</span>
                        <em>{a.kind[l]}</em>
                      </button>
                      <div id={`st-${i}`} className="st-more">
                        <p>{a.note[l]}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <Go className="st-back" href="/about">
            {l ? 'Back to About' : 'Kembali ke Tentang'}
          </Go>
        </div>
      </div>
    </section>
  );
}
