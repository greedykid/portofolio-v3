import type { ReactNode } from 'react';

/**
 * Satu kotak isian: label, input atau textarea, lalu pesan salahnya.
 * Input di dalamnya harus memakai `id` yang sama dan punya placeholder (boleh satu spasi),
 * karena tanda "sudah diisi" dibaca dari situ.
 */
export default function Field({ id, label, wide, error, children, foot }: { id: string; label: string; wide?: boolean; error?: string | null; children: ReactNode; foot?: ReactNode }) {
  return (
    <div
      className={`sh-f${wide ? ' sh-wide' : ''}${error ? ' sh-bad' : ''}`}
      onMouseDown={(e) => {
        if ((e.target as Element).closest('input, textarea, button')) return;
        e.preventDefault();
        e.currentTarget.querySelector<HTMLElement>('input, textarea')?.focus();
      }}
    >
      <label htmlFor={id}>
        {label}
        <i />
      </label>
      {children}
      <p className="sh-err" id={`${id}-err`}>
        {error}
      </p>
      {foot}
    </div>
  );
}

/** Atribut yang menghubungkan input dengan pesan salahnya. */
export const fieldState = (id: string, error?: string | null) => ({ id, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-err` : undefined });
