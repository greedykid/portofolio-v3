import { Fragment, type CSSProperties } from 'react';

/** Teks yang naik kata demi kata saat halaman masuk. Bagian di antara *bintang* memakai huruf miring. */
export default function Split({ text }: { text: string }) {
  let n = 0;
  const words = (part: string) =>
    part.split(/(\s+)/).map((w, i) =>
      !w ? null : /^\s+$/.test(w) ? (
        ' '
      ) : (
        <span key={i} className="sh-w">
          <span className="sh-wi" style={{ '--d': n++ } as CSSProperties}>
            {w}
          </span>
        </span>
      )
    );
  return (
    <>
      {text.split('*').map((part, i) =>
        i % 2 ? <em key={i}>{words(part)}</em> : <Fragment key={i}>{words(part)}</Fragment>
      )}
    </>
  );
}
