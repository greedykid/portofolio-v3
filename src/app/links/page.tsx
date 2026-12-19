import type { Metadata } from 'next';
import Links from '@/modules/extra/Links';
import '@/modules/extra/extra.css';

export const metadata: Metadata = {
  title: 'Tautan',
  description: 'Semua tempat untuk menemukan Rizki Arbiansyah: email, LinkedIn, GitHub, Instagram, dan lainnya.',
};

export default function LinksPage() {
  return <Links />;
}
