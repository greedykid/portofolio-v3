import type { Metadata } from 'next';
import About from '@/modules/about/About';
import './about.css';

export const metadata: Metadata = {
  title: 'Tentang',
  description: 'Rizki Arbiansyah, lulusan Sistem Informasi Universitas Gunadarma: keahlian web dan IT support, teknologi yang dipakai, pendidikan, dan sertifikat.',
};

export default function AboutPage() {
  return <About year={new Date().getFullYear()} />;
}
