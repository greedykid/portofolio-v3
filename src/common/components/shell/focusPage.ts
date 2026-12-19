let fresh = false;

/** Fokus ke area gulir supaya tombol panah dan Space langsung jalan. */
export function focusPage() {
  document.getElementById('scroll')?.focus({ preventScroll: true });
  fresh = true;
}

/**
 * Selama pengunjung belum memilih tempat sendiri, Tab pertama tetap mulai dari logo,
 * seperti di halaman biasa.
 */
export function mountFirstTab() {
  const ac = new AbortController();
  const o = { signal: ac.signal, capture: true };
  window.addEventListener('pointerdown', () => (fresh = false), o);
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Tab' || !fresh) return;
      fresh = false;
      if (e.shiftKey || document.activeElement?.id !== 'scroll') return;
      const logo = document.querySelector<HTMLElement>('.sh-logo');
      if (!logo) return;
      e.preventDefault();
      logo.focus();
    },
    o
  );
  return () => ac.abort();
}
