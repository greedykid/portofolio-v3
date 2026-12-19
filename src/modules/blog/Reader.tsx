'use client';

import { memo, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/common/context/LanguageContext';
import type { Post, PostMeta } from '@/common/libs/blog';
import Split from '@/common/components/shell/Split';
import { clamp, isStill } from '@/motion/math';
import { postDate } from './date';
import { POST_ART, POST_LOOK, defaultArt } from './illustrations';

interface Props {
  post: Post;
  no: number;
  total: number;
  next: PostMeta | null;
}

// isi artikel tidak boleh ikut digambar ulang, karena tombol salinnya diubah langsung
const Body = memo(function Body({ html }: { html: string }) {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
});

async function copy(pre: HTMLElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(pre.textContent ?? '');
    return true;
  } catch {
    const g = getSelection();
    if (!g) return false;
    const q = document.createRange();
    q.selectNodeContents(pre);
    g.removeAllRanges();
    g.addRange(q);
    const ok = document.execCommand('copy');
    if (ok) g.removeAllRanges();
    return ok;
  }
}

export default function Reader({ post, no, total, next }: Props) {
  const { locale } = useLanguage();
  const en = locale !== 'id';
  const t = (id: string, eng: string) => (en ? eng : id);
  const root = useRef<HTMLElement>(null);
  const aside = useRef<HTMLElement>(null);
  const [at, setAt] = useState(-1);
  const look = POST_LOOK[(no - 1) % POST_LOOK.length];

  useEffect(() => {
    const sc = document.getElementById('scroll')!;
    const side = aside.current!;
    const heads = [...root.current!.querySelectorAll('.bl-prose h2')];
    const mark = () => {
      const max = Math.max(1, sc.scrollHeight - sc.clientHeight);
      let n = -1;
      heads.forEach((h, i) => {
        if (h.getBoundingClientRect().top < innerHeight * 0.4) n = i;
      });
      if (sc.scrollTop >= max - 4 && sc.scrollTop > 0) n = heads.length - 1;
      setAt(n);
      side.style.setProperty('--p', String(clamp(sc.scrollTop / max)));
    };
    mark();
    sc.addEventListener('scroll', mark, { passive: true });
    window.addEventListener('resize', mark);
    return () => {
      sc.removeEventListener('scroll', mark);
      window.removeEventListener('resize', mark);
    };
  }, [post.slug]);

  useEffect(() => {
    root.current!.querySelectorAll('.bl-copy').forEach((b) => (b.textContent = en ? 'Copy' : 'Salin'));
  }, [en, post.slug]);

  const jump = (e: MouseEvent, id: string) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' });
    history.replaceState(history.state, '', `#${id}`);
  };

  const onCopy = async (e: MouseEvent) => {
    const b = (e.target as Element).closest('.bl-copy');
    if (!b) return;
    const ok = await copy(b.closest('.bl-code')!.querySelector('pre')!);
    b.textContent = ok ? t('Tersalin', 'Copied') : t('Gagal menyalin', 'Copy failed');
    setTimeout(() => (b.textContent = t('Salin', 'Copy')), 1800);
  };

  return (
    <section ref={root} className="bl-read sh-view">
      <div className="sh-grid">
        <aside ref={aside} className="bl-side">
          <Link className="bl-all sh-fade" href="/blog">
            <span>{t('Semua tulisan', 'All articles')}</span>
            <span className="sh-mute">
              0{no} / 0{total}
            </span>
          </Link>
          {post.headings.length > 1 && (
            <nav className="bl-toc sh-fade" aria-label={t('Daftar isi', 'Contents')}>
              <p className="sh-lab">({t('Isi', 'Contents')})</p>
              {post.headings.map((h, i) => (
                <a key={h.id} href={`#${h.id}`} aria-current={i === at ? 'true' : undefined} onClick={(e) => jump(e, h.id)}>
                  <i className={`sh-${look.mark}`} />
                  <span lang="id">{h.text}</span>
                </a>
              ))}
            </nav>
          )}
        </aside>
        <article className="bl-art">
          <h1 lang="id">
            <Split text={post.title} />
          </h1>
          <div className="bl-ill sh-fade" style={{ '--bg': look.bg } as CSSProperties}>
            {post.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.cover} alt="" />
            ) : (
              <svg viewBox="0 0 800 320" aria-hidden="true" dangerouslySetInnerHTML={{ __html: POST_ART[post.slug] ?? defaultArt(post.slug) }} />
            )}
          </div>
          <div className="bl-prose" lang="id" onClick={onCopy}>
            <p className="bl-lead">{post.description}</p>
            <Body html={post.content} />
          </div>
          <dl className="sh-meta bl-meta sh-fade">
            <dt>({t('Tanggal', 'Date')})</dt>
            <dd>{postDate(post.date, locale)}</dd>
            <dt>({t('Topik', 'Topics')})</dt>
            <dd>{post.tags.join(', ')}</dd>
            <dt>({t('Waktu', 'Length')})</dt>
            <dd>{en ? `${post.readingTime} min read` : `${post.readingTime} menit baca`}</dd>
            {en && (
              <>
                <dt>(Language)</dt>
                <dd>Article in Indonesian</dd>
              </>
            )}
          </dl>
          {next && (
            <Link className="sh-next bl-next" href={`/blog/${next.slug}`}>
              <span className="sh-mute">{t('Baca juga', 'Read next')}</span>
              <b>
                <i className={`sh-${POST_LOOK[(no % total) % POST_LOOK.length].mark}`} />
                <span lang="id">{next.title}</span>
              </b>
            </Link>
          )}
        </article>
      </div>
    </section>
  );
}
