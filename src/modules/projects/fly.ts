/** Posisi gambar di daftar proyek, supaya halaman detail bisa meneruskan gerakannya. */
let from: { id: string; rect: DOMRect; at: number } | null = null;

export const setFly = (id: string, rect: DOMRect) => {
  from = { id, rect, at: performance.now() };
};

/** Sekali pakai, dan kedaluwarsa kalau halamannya lama terbuka. */
export const takeFly = (id: string) => {
  const f = from;
  from = null;
  return f && f.id === id && performance.now() - f.at < 2500 ? f.rect : null;
};
