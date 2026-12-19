export type Problem = 'empty' | 'email';

/** Alasan isi field belum bisa dikirim, atau null kalau sudah benar. */
export function fieldProblem(value: string, email = false): Problem | null {
  const v = value.trim();
  if (!v) return 'empty';
  return email && !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(v) ? 'email' : null;
}
