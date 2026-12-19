import type { Metadata } from 'next';
import Behind from '@/modules/extra/Behind';
import '@/modules/extra/extra.css';

export const metadata: Metadata = {
  title: 'Di balik layar',
  description: 'Cara kerja website Rizki Arbiansyah: Next.js, TypeScript, Firestore, dan animasi yang ditulis sendiri.',
};

export default function BehindPage() {
  return <Behind />;
}
