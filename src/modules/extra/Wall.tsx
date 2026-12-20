'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Fill } from '@/common/components/shell/Go';
import type { ClientEnvironment, SiteDailyStats } from '@/common/libs/analytics';
import { fold, pageKey, perSquare, sumBy, wallLayout } from '@/common/libs/statsView';
import { createStatWall, type WallSpot } from '@/motion/statWall';
import { COLORS, REST, label, num } from './statsText';

const TABS = [
  { id: 'Halaman', en: 'Pages', field: 'pages' },
  { id: 'Perangkat', en: 'Devices', field: 'devices' },
  { id: 'Sistem', en: 'Systems', field: 'operatingSystems' },
  { id: 'Browser', en: 'Browsers', field: 'browsers' },
] as const;
const WAITING = 140;

/** Dinding kotak, satu kotak untuk sekian halaman dibuka. `rows` null berarti angkanya masih diambil. */
export default function Wall({ rows, me, en }: { rows: SiteDailyStats[] | null; me: ClientEnvironment | null; en: boolean }) {
  const t = (id: string, eng: string) => (en ? eng : id);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wall = useRef<ReturnType<typeof createStatWall>>(undefined);
  const box = useRef<HTMLDivElement>(null);
  const placed = useRef(0);
  const [width, setWidth] = useState(0);
  const [tab, setTab] = useState(0);

  const { groups, unit } = useMemo(() => {
    if (!rows) return { groups: [], unit: 1 };
    const field = TABS[tab].field;
    const mine = !me ? '' : { pages: 'stats', devices: me.device, operatingSystems: me.os, browsers: me.browser }[field];
    const list = fold(sumBy(rows.map((r) => r[field]), field === 'pages' ? pageKey : undefined), 8);
    const total = list.reduce((n, [, v]) => n + v, 0);
    const per = perSquare(total);
    return {
      unit: per,
      groups: list.map(([key, n], i) => ({ key, n, share: (n / total) * 100, squares: Math.max(1, Math.round(n / per)), color: key === 'other' ? REST : COLORS[i], mine: key === mine })),
    };
  }, [rows, tab, me]);
  const layout = useMemo(() => wallLayout(rows ? groups.map((g) => g.squares) : [WAITING], width || 1), [rows, groups, width]);

  useEffect(() => {
    const w = createStatWall(canvas.current!);
    wall.current = w;
    const see = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    see.observe(box.current!);
    return () => {
      see.disconnect();
      w.stop();
      placed.current = 0;
    };
  }, []);

  useLayoutEffect(() => {
    if (!width) return;
    const step = layout.size + 3;
    const spots: WallSpot[] = [];
    layout.boxes.forEach((b, g) => {
      const n = rows ? groups[g].squares : WAITING;
      for (let i = 0; i < n; i++) {
        const line = Math.floor(i / b.cols);
        spots.push({
          x: b.x + (i % b.cols) * step,
          y: b.y + (layout.narrow ? line : b.rows - 1 - line) * step,
          color: rows ? groups[g].color : '#c9c9c1',
          group: g,
          mine: !!rows && groups[g].mine && i === n - 1,
        });
      }
    });
    wall.current?.place(spots, layout.size, { wait: !rows, jump: !!placed.current && placed.current !== width });
    placed.current = width;
  }, [layout, groups, rows, width]);

  return (
    <div data-no-flicker="">
      {rows && (
        <div className="ex-tabs st-tabs" role="group" aria-label={t('Susun kotaknya menurut', 'Group the squares by')}>
          {TABS.map((x, i) => (
            <button key={x.id} type="button" data-no-flicker="" aria-pressed={i === tab} onClick={() => setTab(i)}>
              <Fill quiet={i === tab} />
              {t(x.id, x.en)}
            </button>
          ))}
        </div>
      )}
      <div ref={box} className={`st-wall${layout.narrow ? ' st-narrow' : ''}`} style={{ height: layout.height - (rows || layout.narrow ? 0 : 84) }}>
        <canvas ref={canvas} aria-hidden="true" />
        {rows && width > 0 && (
          <ul onPointerLeave={() => wall.current?.light(-1)}>
            {groups.map((g, i) => {
              const b = layout.boxes[i];
              const tall = b.rows * (layout.size + 3);
              return (
                <li
                  key={g.key}
                  style={{ left: b.x, top: b.labelY, width: b.w }}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && wall.current?.light(i)}
                  onPointerLeave={() => wall.current?.light(-1)}
                >
                  <b>{num(g.n, en)}</b>
                  <span>{label(g.key, en)}</span>
                  <small>{g.share < 1 ? t('di bawah 1%', 'under 1%') : `${Math.round(g.share)}%`}</small>
                  <div style={layout.narrow ? { top: 0, height: 32 + tall } : { top: -tall - 10, height: tall + 90 }} />
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {rows && (
        <p className="st-key sh-mute">
          <span>
            <i />
            {unit === 1
              ? t('1 kotak = 1 halaman dibuka', '1 square = 1 page view')
              : t(`1 kotak = sekitar ${num(unit, en)} halaman dibuka`, `1 square = about ${num(unit, en)} page views`)}
          </span>
          {groups.some((g) => g.mine) && (
            <span>
              <i className="st-me" />
              {t('Kunjunganmu ada di sini', 'Your visit is in here')}
            </span>
          )}
          <span>{t('Orang yang datang di dua hari dihitung dua kali', 'Someone who comes on two days counts twice')}</span>
        </p>
      )}
    </div>
  );
}
