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
