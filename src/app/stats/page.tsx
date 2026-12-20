import type { Metadata } from 'next';
import Stats from '@/modules/extra/Stats';
import '@/modules/extra/extra.css';
import '@/modules/extra/stats.css';

export const metadata: Metadata = {
  title: 'Statistik',
  description: 'Jumlah kunjungan ke website Rizki Arbiansyah per hari, lengkap dengan halaman yang paling sering dibuka.',
};

export default function StatsPage() {
  return <Stats />;
}
