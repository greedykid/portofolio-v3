'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Locale = 'id' | 'en';

const KEY = 'portfolio_locale';
const LanguageContext = createContext<{ locale: Locale; setLocale: (l: Locale) => void } | undefined>(undefined);

/** Bahasa yang dipilih pengunjung. Server selalu merender bahasa Indonesia. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setState] = useState<Locale>('id');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'id' || saved === 'en') setState(saved);
    } catch {
      // penyimpanan diblokir: tetap bahasa Indonesia
    }
  }, []);

  const setLocale = (l: Locale) => {
    setState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      // penyimpanan diblokir: pilihan hanya berlaku sampai halaman ditutup
    }
  };

  return <LanguageContext.Provider value={{ locale, setLocale }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage harus dipakai di dalam LanguageProvider');
  return context;
}
