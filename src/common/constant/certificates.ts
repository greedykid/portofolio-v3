import type { Pair } from './nav.ts';

export interface Certificate {
  title: string;
  year: number;
  /** nomor yang tercetak di sertifikatnya */
  number: string;
  /** kalau ada, gambarnya di /images/certificates/<nomor>-1.webp dan -2.webp */
  pdf?: string;
  date?: Pair;
}

export const CERTIFICATES: Certificate[] = [
  {
    title: 'Application Implementation and Development',
    year: 2026,
    number: '273573',
    pdf: 'https://e-sert.gunadarma.ac.id/cert/5627/signed_9d7aff2c168960b129795b2127d35b73.pdf.pdf',
    date: ['25 Mei sampai 6 Juni 2026', 'May 25 to June 6, 2026'],
  },
  {
    title: 'Application Development Design',
    year: 2025,
    number: '359981',
    pdf: 'https://e-sert.gunadarma.ac.id/cert/5164/signed_feca943e723ee58fa7bf52b35fb9981e.pdf.pdf',
    date: ['22 sampai 27 September 2025', 'September 22 to 27, 2025'],
  },
  {
    title: 'JavaScript Programming Language Fundamental',
    year: 2025,
    number: '250364',
    pdf: 'https://e-sert.gunadarma.ac.id/cert/4370/8e98130168e399b62676ebf440250364.pdf',
    date: ['14 Mei 2025', 'May 14, 2025'],
  },
  {
    title: 'Wide Area Network (WAN) Using Cisco Router',
    year: 2025,
    number: '949696',
  },
  {
    title: 'Local Area Network (LAN) Using Cisco Router',
    year: 2024,
    number: '519006',
  },
  {
    title: 'Go-Lang for Beginner',
    year: 2024,
    number: '561586',
    pdf: 'https://e-sert.gunadarma.ac.id/cert/2678/signed_7edd14ee56f7a31b55a615c8bebf6bfd.pdf.pdf',
    date: ['Februari 2024', 'February 2024'],
  },
  {
    title: 'Fundamental Web Programming',
    year: 2023,
    number: '393074',
    pdf: 'https://e-sert.gunadarma.ac.id/cert/2404/signed_038d1befe2e1b1b5d7c9a53da9ad3074.pdf.pdf',
    date: ['Februari 2023', 'February 2023'],
  },
  {
    title: 'Fundamental Networking',
    year: 2023,
    number: '661257',
  },
];
