import type { Metadata } from 'next';
import Desk from '@/modules/setup/Desk';
import './setup.css';

export const metadata: Metadata = {
  title: 'Meja kerja',
  description: 'Perangkat, aksesori, dan aplikasi yang dipakai Rizki Arbiansyah setiap hari untuk bikin website dan urusan IT support.',
};

export default function SetupPage() {
  return <Desk />;
}
