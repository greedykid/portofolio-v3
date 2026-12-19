/** Susunan acak baru untuk empat bentuk logo. Paling sedikit tiga bentuk pindah tempat. */
export function nextOrder(prev: number[], rnd: () => number = Math.random): number[] {
  for (;;) {
    const to = [...prev];
    for (let i = to.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [to[i], to[j]] = [to[j], to[i]];
    }
    if (to.filter((v, k) => v !== prev[k]).length >= 3) return to;
  }
}
