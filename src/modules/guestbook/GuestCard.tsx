'use client';

import { useState, type CSSProperties } from 'react';
import { STRAPS } from '@/common/constant/guestbook';

interface Props {
  strap: number;
  name: string;
  message: string;
  tag?: string;
  date?: string;
  en: boolean;
  draft?: boolean;
  fresh?: boolean;
  likes?: number;
  liked?: boolean;
  onLike?: () => void;
  onDelete?: () => void;
}

/** Kartu nama tamu yang menggantung pada tali. Nama dan pesan selalu tampil sebagai teks biasa. */
export default function GuestCard({ strap, name, message, tag, date, en, draft, fresh, likes = 0, liked, onLike, onDelete }: Props) {
  const [sure, setSure] = useState(false);
  const s = STRAPS[strap];
  const style = { '--tc': s.color, '--tf': s.text, '--t2': STRAPS[(strap + 2) % 5].color, '--tr': s.radius } as CSSProperties;
  return (
    <article className={`gb-item${draft ? ' gb-draft' : ''}${fresh ? ' gb-new' : ''}`} style={style}>
      <div className="gb-swing">
        <div className="gb-card">
          <div className="gb-head">
            <i />
            <span>{tag ?? date}</span>
          </div>
          <h3>{name}</h3>
          <p>{message}</p>
          {(onLike || onDelete) && (
            <div className="gb-foot">
              {onDelete && (
                <button type="button" className={sure ? 'gb-sure' : undefined} onClick={() => (sure ? onDelete() : setSure(true))} onBlur={() => setSure(false)}>
                  {sure ? (en ? 'Delete it?' : 'Yakin hapus?') : en ? 'Delete' : 'Hapus'}
                </button>
              )}
              {onLike && (
                <button type="button" aria-pressed={!!liked} onClick={onLike} aria-label={`${en ? 'Like the message from' : 'Suka pesan dari'} ${name}, ${likes}`}>
                  <i />
                  {en ? 'Like' : 'Suka'}
                  {likes > 0 && <span>{likes}</span>}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
