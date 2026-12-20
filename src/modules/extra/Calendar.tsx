'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { PrevNext } from '@/common/components/shell/Go';
import type { SiteDailyStats } from '@/common/libs/analytics';
import { fold, monthsOf, pageKey, sumBy } from '@/common/libs/statsView';
import { isStill } from '@/motion/math';
import { count, day, label, num } from './statsText';

/** Kalender kunjungan. Makin biru makin ramai, dan tanggal yang dipilih punya rincian di bawahnya. */
export default function Calendar({ rows, en }: { rows: SiteDailyStats[]; en: boolean }) {
  const t = (id: string, eng: string) => (en ? eng : id);
  const strip = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState('');
  const [peek, setPeek] = useState('');
  const [edge, setEdge] = useState({ fits: true, first: false, last: true });

  const first = rows[0].date;
  const end = rows[rows.length - 1].date;
  const byDate = useMemo(() => new Map(rows.map((r) => [r.date, r])), [rows]);
  const months = useMemo(() => monthsOf(first, end), [first, end]);
  const max = Math.max(1, ...rows.map((r) => r.pageviews));
  const chosen = byDate.has(pick) ? pick : end;
  const shown = byDate.get(peek) ?? byDate.get(chosen)!;
  const pages = fold(sumBy([shown.pages], pageKey), 6);
  const top = Math.max(1, ...pages.map((x) => x[1]));

  const measure = useCallback(() => {
    const s = strip.current!;
    const room = s.scrollWidth - s.clientWidth;
    setEdge({ fits: room < 4, first: s.scrollLeft < 4, last: s.scrollLeft > room - 4 });
  }, []);
  // bulan terbaru yang tampil lebih dulu, juga setelah ukuran layar berubah
  useLayoutEffect(() => {
    const s = strip.current!;
    s.scrollLeft = s.scrollWidth;
    measure();
  }, [months, measure]);
  useEffect(() => {
    const s = strip.current!;
    let was = s.clientWidth;
    const see = new ResizeObserver(() => {
      if (s.clientWidth === was) return;
      was = s.clientWidth;
      s.scrollLeft = s.scrollWidth;
      measure();
    });
    see.observe(s);
    return () => see.disconnect();
  }, [measure]);

  const move = (by: number) => {
    const s = strip.current!;
    s.scrollBy({ left: by * ((s.firstElementChild as HTMLElement).offsetWidth + 32), behavior: isStill() ? 'auto' : 'smooth' });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.target !== strip.current || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    move(e.key === 'ArrowLeft' ? -1 : 1);
  };

  return (
    <section className="st-part" data-no-flicker="">
      <div className="st-head">
        <h2>{t('Kapan orang mampir', 'When people stop by')}</h2>
        <p className="st-scale">
          {t('Sedikit', 'Quiet')}
          <span>
            {[1, 2, 3, 4].map((n) => (
              <i key={n} className={`st-l${n}`} />
            ))}
          </span>
          {t(`Paling ramai, ${num(max, en)} sehari`, `Busiest, ${num(max, en)} a day`)}
        </p>
      </div>
      <div ref={strip} className="st-months" tabIndex={0} role="group" aria-label={t('Kalender kunjungan', 'Visit calendar')} onScroll={measure} onKeyDown={onKey}>
        {months.map((m) => {
          let sum = 0;
          const cells = Array.from({ length: m.days }, (_, i) => {
            const date = `${m.key}-${String(i + 1).padStart(2, '0')}`;
            const r = byDate.get(date);
            const style = i ? undefined : { gridColumnStart: m.lead + 1 };
            if (!r)
              return (
                <p key={date} style={style} className={date > end ? 'st-later' : undefined}>
                  {i + 1}
                </p>
              );
            sum += r.pageviews;
            return (
              <button
                key={date}
                type="button"
                style={style}
                className={`st-l${Math.min(4, Math.max(1, Math.ceil((r.pageviews / max) * 4)))}`}
                aria-pressed={date === chosen}
                aria-label={`${day(date, en, { day: 'numeric', month: 'long', year: 'numeric' })}: ${count(r.pageviews, en, 'halaman dibuka', 'page view')}`}
                onClick={() => setPick(date)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek(date)}
                onPointerLeave={() => setPeek('')}
              >
                {i + 1}
              </button>
            );
          });
          return (
            <div key={m.key}>
              <h3>
                {day(`${m.key}-01`, en, { month: 'long', year: 'numeric' })}
                <span className="sh-mute">{t(`${num(sum, en)} dibuka`, count(sum, true, '', 'view'))}</span>
              </h3>
              <div className="st-days">
                {[...(en ? 'MTWTFSS' : 'SSRKJSM')].map((x, i) => (
                  <small key={i} aria-hidden="true">
                    {x}
                  </small>
                ))}
                {cells}
              </div>
            </div>
          );
        })}
      </div>
      {!edge.fits && (
        <div className="st-move">
          <PrevNext prev={t('Sebelumnya', 'Previous')} next={t('Berikutnya', 'Next')} onPrev={() => move(-1)} onNext={() => move(1)} first={edge.first} last={edge.last} />
        </div>
      )}
      <div className="sh-grid st-day" aria-live="polite">
        <div>
          <p className="sh-mute">{day(shown.date, en, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <p className="st-big">
            {t(
              `${num(shown.pageviews, en)} halaman dibuka oleh ${num(shown.visitors, en)} pengunjung dalam ${num(shown.sessions, en)} sesi`,
              `${count(shown.pageviews, en, '', 'page')} opened by ${count(shown.visitors, en, '', 'visitor')} in ${count(shown.sessions, en, '', 'session')}`
            )}
          </p>
        </div>
        <ul>
          {pages.map(([k, v]) => (
            <li key={`${shown.date}${k}`}>
              <span>{label(k, en)}</span>
              <i className={k === 'other' ? 'st-rest' : undefined} style={{ width: `${Math.max(3, (v / top) * 100)}%` }} />
              <b>{num(v, en)}</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
