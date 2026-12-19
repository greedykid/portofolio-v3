import type { Metadata } from 'next';
import Contact from '@/modules/contact/Contact';
import './contact.css';

export const metadata: Metadata = {
  title: 'Kontak',
  description: 'Hubungi Rizki Arbiansyah untuk lowongan, pembuatan website, atau urusan IT support di Jakarta.',
};

export default function ContactPage() {
  return <Contact year={new Date().getFullYear()} />;
}
