import type { Metadata } from 'next';
import Lost from '@/modules/extra/Lost';

export const metadata: Metadata = {
  title: 'Halaman tidak ditemukan',
};

export default function NotFound() {
  return <Lost />;
}
