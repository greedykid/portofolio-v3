import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 };

/** Gambar pratinjau tautan, dipakai halaman utama dan setiap tulisan. */
export async function ogImage({ title, text, note }: { title: string; text: string; note: string }) {
  const font = (w: string) => readFile(join(process.cwd(), 'public', 'fonts', 'Onest', `Onest-${w}.ttf`));
  const [regular, medium] = await Promise.all([font('Regular'), font('Medium')]);
  const long = title.length > 28;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#f4f3ee', color: '#0f0f11', padding: '56px 64px', fontFamily: 'Onest' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 26 }}>
          <div style={{ display: 'flex' }}>
            <div style={{ width: 48, height: 48, background: '#1236ff' }} />
            <div style={{ width: 48, height: 48, background: '#0f0f11', borderRadius: 24 }} />
            <div style={{ width: 48, height: 48, background: '#ff4420', borderRadius: '24px 24px 0 0' }} />
            <svg width="48" height="48" viewBox="0 0 48 48">
              <path d="M0 0L48 48H0Z" fill="#ffb60f" />
            </svg>
          </div>
          <div style={{ color: '#73736c' }}>{note}</div>
        </div>
        <div style={{ display: 'flex', fontSize: long ? 92 : 132, lineHeight: 0.98, letterSpacing: long ? -4.5 : -7, maxWidth: 1060 }}>{title}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '2px solid #0f0f11', paddingTop: 22, fontSize: 26, lineHeight: 1.35 }}>
          <div style={{ display: 'flex', maxWidth: 700 }}>{text}</div>
          <div style={{ color: '#73736c' }}>rizkiarbiansyah.vercel.app</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Onest', data: regular, weight: 400 },
        { name: 'Onest', data: medium, weight: 500 },
      ],
    }
  );
}
