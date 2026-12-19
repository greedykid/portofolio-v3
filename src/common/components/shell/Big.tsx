import type { CSSProperties } from 'react';

/** Judul raksasa yang naik per huruf. Bagian di antara *bintang* memakai huruf miring. */
export default function Big({ text }: { text: string }) {
  let k = 0;
  const words = (part: string) =>
    part.split(/(\s+)/).map((w, i) =>
      !w ? null : /^\s+$/.test(w) ? (
        ' '
      ) : (
        <span key={i} className="sh-bw">
          {[...w].map((c, j) => (
            <span key={j} className="sh-c" style={{ '--k': k++ } as CSSProperties}>
              {c}
            </span>
          ))}
        </span>
      )
    );
  return (
    <h1 className="sh-huge" aria-label={text.replace(/\*/g, '')}>
      <span aria-hidden="true">
        {text.split('*').map((part, i) => (i % 2 ? <em key={i}>{words(part)}</em> : <span key={i}>{words(part)}</span>))}
      </span>
    </h1>
  );
}
