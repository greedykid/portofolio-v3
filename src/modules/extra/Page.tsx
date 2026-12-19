import type { ReactNode } from 'react';
import Split from '@/common/components/shell/Split';

/** Kerangka halaman tambahan: judul besar, kalimat pembuka, lalu isinya. */
export default function Page({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <section className="ex sh-view">
      <div className="ex-top sh-grid">
        <h1>
          <Split text={title} />
        </h1>
        <p className="sh-say">
          <Split text={intro} />
        </p>
      </div>
      {children}
    </section>
  );
}
