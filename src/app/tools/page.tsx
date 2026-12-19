import type { Metadata } from 'next';
import Tools from '@/modules/extra/Tools';
import '@/modules/extra/extra.css';

export const metadata: Metadata = {
  title: 'Alat dan keahlian',
  description: 'Alat dan keahlian Rizki Arbiansyah: Laravel, MySQL, Next.js, perawatan komputer, printer, dan dasar jaringan.',
};

export default function ToolsPage() {
  return <Tools />;
}
