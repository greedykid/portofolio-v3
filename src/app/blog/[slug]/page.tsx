import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllPosts, getPostBySlug } from '@/common/libs/blog';
import Reader from '@/modules/blog/Reader';
import '../blog.css';

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

/** Alamat di luar daftar langsung dijawab 404. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  return {
    title: `${post.title}: Blog`,
    description: post.description,
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getPostBySlug(slug),
    getAllPosts(),
  ]);

  if (!post) notFound();

  const i = allPosts.findIndex((p) => p.slug === slug);
  const next = allPosts.length > 1 ? allPosts[(i + 1) % allPosts.length] : null;

  return <Reader key={slug} post={post} no={i + 1} total={allPosts.length} next={next} />;
}
