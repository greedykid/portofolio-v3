import type { Metadata } from 'next';
import { Instrument_Serif } from 'next/font/google';
import { LanguageProvider } from '@/common/context/LanguageContext';
import Shell from '@/common/components/shell/Shell';
import { SITE, PROFILE, SOCIAL_MEDIA } from '@/common/constant/data';
import './globals.css';
import './shell.css';

// tahan halaman sebelum digambar kalau pembuka akan diputar. Kalau skrip utama gagal dimuat, halaman tetap terbuka sendiri
const INTRO = `try{var d=document.documentElement;if(location.pathname==='/'&&!sessionStorage.getItem('intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='wait';setTimeout(function(){if(d.dataset.intro==='wait')delete d.dataset.intro},6000)}}catch(e){}`;

const serif = Instrument_Serif({ weight: '400', style: 'italic', subsets: ['latin'], variable: '--font-serif' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.title}: ${PROFILE.name}`,
    template: `%s | ${PROFILE.name}`,
  },
  description: SITE.description,
  keywords: [
    'Rizki Arbiansyah',
    'Rizki Arbi',
    'Web Developer',
    'IT Support',
    'Software Engineer',
    'Laravel',
    'Next.js',
    'MySQL',
    'Tailwind CSS',
    'PHP',
    'Universitas Gunadarma',
    'GEGARES',
    'Berkah Mulia',
    'Portfolio',
    'Jakarta Barat',
  ],
  authors: [{ name: PROFILE.name, url: SITE.url }],
  creator: PROFILE.name,
  publisher: PROFILE.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    alternateLocale: ['en_US'],
    url: SITE.url,
    title: SITE.title,
    description: SITE.description,
    siteName: SITE.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE.title,
    description: SITE.description,
    creator: '@rizkiarbi',
  },
  // relatif terhadap alamat tiap halaman, supaya tidak semua halaman mengaku sebagai beranda
  alternates: {
    canonical: './',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: PROFILE.name,
    url: SITE.url,
    jobTitle: PROFILE.role,
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'Universitas Gunadarma',
    },
    knowsAbout: [
      'Laravel',
      'PHP',
      'MySQL',
      'Tailwind CSS',
      'IT Support',
      'Next.js',
      'Hardware Troubleshooting',
      'Network Administration',
    ],
    sameAs: [
      SOCIAL_MEDIA.github,
      SOCIAL_MEDIA.linkedin,
      SOCIAL_MEDIA.instagram,
      SOCIAL_MEDIA.threads,
    ],
  };

  return (
    <html lang="id" className={`light ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: INTRO }} />
        <LanguageProvider>
          <Shell>{children}</Shell>
        </LanguageProvider>
      </body>
    </html>
  );
}
