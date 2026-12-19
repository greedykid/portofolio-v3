'use client';

import Link from 'next/link';
import { useLanguage } from '@/common/context/LanguageContext';
import type { PostMeta } from '@/common/libs/blog';
import Split from '@/common/components/shell/Split';
import { postDate } from './date';
import { POST_LOOK } from './illustrations';

export default function PostList({ posts }: { posts: PostMeta[] }) {
  const { locale } = useLanguage();
  const en = locale !== 'id';
  return (
    <section className="bl-list sh-view">
      <h1 className="sr-only">{en ? 'Writing' : 'Tulisan'}</h1>
      <div className="sh-grid">
        <p className="sh-say">
          <Split
            text={
              en
                ? 'My study notes on Laravel, MySQL, networks and IT support. They’re in Indonesian.'
                : 'Catatan belajar saya soal Laravel, MySQL, jaringan, dan IT support. Siapa tahu berguna buat kamu juga.'
            }
          />
        </p>
        <div className="bl-posts">
          {posts.map((p, i) => (
            <Link key={p.slug} href={`/blog/${p.slug}`}>
              <i className={`sh-${POST_LOOK[i % POST_LOOK.length].mark}`} />
              <span className="bl-t" lang="id">
                <Split text={p.title} />
              </span>
              <time className="sh-fade" dateTime={p.date}>
                {postDate(p.date, locale)}
              </time>
            </Link>
          ))}
          {!posts.length && <p>{en ? 'Nothing here yet.' : 'Belum ada tulisan.'}</p>}
        </div>
      </div>
    </section>
  );
}
