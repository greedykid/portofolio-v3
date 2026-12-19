import type { Metadata } from 'next';
import Guestbook from '@/modules/guestbook/Guestbook';
import './guestbook.css';

export const metadata: Metadata = {
  title: 'Buku tamu',
  description: 'Tinggalkan pesan untuk Rizki Arbiansyah: pilih warna tali, tulis nama, lalu gantung kartumu.',
};

export default function GuestbookPage() {
  return <Guestbook />;
}
