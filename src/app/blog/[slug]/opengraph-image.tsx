import { getAllPosts, getPostBySlug } from '@/common/libs/blog';
import { ogImage } from '@/common/libs/og';

export const alt = 'Tulisan Rizki Arbiansyah';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export const dynamicParams = false;
export const generateStaticParams = async () => (await getAllPosts()).map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPostBySlug((await params).slug);
  return ogImage({
    title: post?.title ?? 'Tulisan',
    text: post?.description ?? 'Catatan belajar soal web, jaringan, dan IT support.',
    note: 'Tulisan Rizki Arbiansyah',
  });
}
