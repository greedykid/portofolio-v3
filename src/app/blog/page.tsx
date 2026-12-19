import type { Metadata } from 'next';
import { getAllPosts } from '@/common/libs/blog';
import PostList from '@/modules/blog/PostList';
import './blog.css';

export const metadata: Metadata = {
  title: 'Tulisan',
  description: 'Catatan belajar Rizki Arbiansyah soal Laravel, MySQL, jaringan, dan IT support.',
};

export default async function BlogPage() {
  return <PostList posts={await getAllPosts()} />;
}
