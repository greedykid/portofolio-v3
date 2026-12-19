export interface Visit {
  day: string;
  path: string;
  browser: string;
  device: string;
  os: string;
  newVisitor: boolean;
  newSession: boolean;
}

export interface DayStats {
  date: string;
  pageviews: number;
  visitors: number;
  sessions: number;
  pages: Record<string, number>;
  browsers: Record<string, number>;
  devices: Record<string, number>;
  operatingSystems: Record<string, number>;
}

const plus = (map: Record<string, number> | undefined, key: string) => ({ ...map, [key]: (map?.[key] ?? 0) + 1 });

/** Catatan satu hari setelah ditambah satu kunjungan. Aturan Firestore hanya menerima kenaikan satu per satu. */
export const addVisit = (old: Partial<DayStats> | null, v: Visit): DayStats => ({
  date: v.day,
  pageviews: (old?.pageviews ?? 0) + 1,
  visitors: (old?.visitors ?? 0) + (v.newVisitor ? 1 : 0),
  sessions: (old?.sessions ?? 0) + (v.newSession ? 1 : 0),
  pages: plus(old?.pages, v.path),
  browsers: plus(old?.browsers, v.browser),
  devices: plus(old?.devices, v.device),
  operatingSystems: plus(old?.operatingSystems, v.os),
});

/** Menjalankan pekerjaan satu per satu. Yang gagal tidak menghentikan yang berikutnya. */
export const inOrder = () => {
  let last: Promise<unknown> = Promise.resolve();
  return <T>(job: () => Promise<T>): Promise<T> => {
    const run = last.then(job, job);
    last = run;
    return run;
  };
};

const wib = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' });

/** Tanggal menurut WIB, misalnya 2026-12-19. */
export const dayKey = (now = new Date()) => {
  const p = Object.fromEntries(wib.formatToParts(now).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};

/** Browser, sistem, dan jenis perangkat. `touch` membedakan iPad dari Mac, karena user agent-nya sama. */
export function readAgent(ua: string, touch = 0) {
  const has = (r: RegExp) => r.test(ua);
  const ipad = has(/ipad/i) || (has(/macintosh/i) && touch > 1);
  const browser = has(/edg/i) ? 'Edge' : has(/firefox|fxios/i) ? 'Firefox' : has(/opr\//i) ? 'Opera' : has(/chrome|crios/i) ? 'Chrome' : has(/safari/i) ? 'Safari' : 'Other browser';
  // iOS lebih dulu, karena user agent iPhone juga menyebut "like Mac OS X"
  const os = ipad || has(/iphone|ipod/i) ? 'iOS' : has(/windows nt/i) ? 'Windows' : has(/macintosh|mac os x/i) ? 'macOS' : has(/android/i) ? 'Android' : has(/linux/i) ? 'Linux' : 'Other OS';
  const device = ipad || has(/tablet/i) ? 'Tablet' : has(/mobile/i) ? 'Mobile' : 'Desktop';
  return { browser, os, device };
}
