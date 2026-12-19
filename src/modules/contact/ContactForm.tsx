'use client';

import { useState, type FormEvent } from 'react';
import { useLanguage } from '@/common/context/LanguageContext';
import { PROFILE } from '@/common/constant/data';

/** Form pesan yang dikirim ke email lewat FormSubmit. */
export default function ContactForm() {
  const { locale } = useLanguage();
  const en = locale !== 'id';
  const t = (id: string, eng: string) => (en ? eng : id);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === 'sending') return;
    const form = e.currentTarget;
    const data = new FormData(form);
    data.append('_subject', `[Portofolio v3] Pesan Baru dari ${data.get('name')}`);
    data.append('_template', 'table');
    data.append('_captcha', 'false');
    setState('sending');
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      // FormSubmit bisa menjawab 200 tapi menolak pesannya
      const answer = await res.json().catch(() => null);
      if (!res.ok || String(answer?.success) === 'false') throw new Error(String(res.status));
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  };

  return (
    <form className="ct-form" onSubmit={send}>
      <h2 className="sh-lab">{t('(Atau tulis di sini)', '(Or write it here)')}</h2>
      <div className="ct-two">
        <div className="sh-field">
          <label htmlFor="ct-name">{t('Nama kamu', 'Your name')}</label>
          <input id="ct-name" name="name" type="text" autoComplete="name" required />
        </div>
        <div className="sh-field">
          <label htmlFor="ct-email">{t('Email kamu', 'Your email')}</label>
          <input id="ct-email" name="email" type="email" autoComplete="email" required />
        </div>
      </div>
      <div className="sh-field">
        <label htmlFor="ct-message">{t('Pesannya', 'Your message')}</label>
        <textarea id="ct-message" name="message" rows={3} required />
      </div>
      <button className="sh-go" type="submit" aria-disabled={state === 'sending'}>
        {state === 'sending' ? t('Sebentar...', 'One moment...') : t('Kirim pesannya', 'Send it')}
      </button>
      <p className="ct-note" role="status">
        {state === 'sent' && t('Sip, pesanmu sudah masuk. Saya balas lewat email, ya.', 'Got it. I’ll reply by email.')}
        {state === 'error' && (
          <>
            {t('Pesannya gagal dikirim. Tulisanmu masih ada di sini. Kirim langsung saja ke', 'That didn’t go through. Your text is still here. You can email me directly at')}{' '}
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          </>
        )}
      </p>
    </form>
  );
}
