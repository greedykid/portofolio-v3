'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLanguage } from '@/common/context/LanguageContext';
import { PROFILE } from '@/common/constant/data';
import { fieldProblem, type Problem } from '@/common/libs/field';
import Field, { fieldState } from '@/common/components/shell/Field';
import Go from '@/common/components/shell/Go';

type Name = 'name' | 'email' | 'message';
const NAMES: Name[] = ['name', 'email', 'message'];

/** Form pesan yang dikirim ke email lewat FormSubmit. */
export default function ContactForm() {
  const { locale } = useLanguage();
  const en = locale !== 'id';
  const t = (id: string, eng: string) => (en ? eng : id);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [fresh, setFresh] = useState(false);
  const [bad, setBad] = useState<Partial<Record<Name, Problem | null>>>({});
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const say = (n: Name) => {
    if (bad[n] === 'email') return t('Emailnya sepertinya belum lengkap.', 'That email looks incomplete.');
    if (!bad[n]) return null;
    if (n === 'name') return t('Namanya diisi dulu, ya.', 'Please add your name first.');
    if (n === 'email') return t('Emailnya diisi dulu, ya. Saya balas ke situ.', 'Please add your email, so I can reply.');
    return t('Pesannya masih kosong.', 'Your message is still empty.');
  };
  const props = (n: Name) => ({
    ...fieldState(`ct-${n}`, bad[n]),
    name: n,
    required: true,
    onChange: (e: { target: { value: string } }) => bad[n] && setBad((b) => ({ ...b, [n]: fieldProblem(e.target.value, n === 'email') })),
    onBlur: (e: { target: { value: string } }) => e.target.value.trim() && setBad((b) => ({ ...b, [n]: fieldProblem(e.target.value, n === 'email') })),
  });

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === 'sending' || fresh) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const found = Object.fromEntries(NAMES.map((n) => [n, fieldProblem(String(data.get(n) ?? ''), n === 'email')]));
    setBad(found);
    const first = NAMES.find((n) => found[n]);
    if (first) {
      setState('idle');
      form.querySelector<HTMLElement>(`#ct-${first}`)?.focus();
      return;
    }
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
      setFresh(true);
      timer.current = window.setTimeout(() => setFresh(false), 2600);
    } catch {
      setState('error');
    }
  };

  return (
    <form className="ct-form" onSubmit={send} noValidate>
      <h2 className="sh-lab">{t('(Atau tulis di sini)', '(Or write it here)')}</h2>
      <div className="sh-form">
        <Field id="ct-name" label={t('Nama kamu', 'Your name')} error={say('name')}>
          <input {...props('name')} type="text" autoComplete="name" placeholder=" " />
        </Field>
        <Field id="ct-email" label={t('Email kamu', 'Your email')} error={say('email')}>
          <input {...props('email')} type="email" autoComplete="email" placeholder={t('kamu@email.com', 'you@email.com')} />
        </Field>
        <Field id="ct-message" label={t('Pesannya', 'Your message')} wide error={say('message')}>
          <textarea {...props('message')} rows={3} placeholder={t('Cerita singkat saja dulu', 'A short note is fine')} />
        </Field>
        <div className="sh-send">
          <Go main full type="submit" state={state === 'sending' ? 'wait' : fresh ? 'ok' : undefined} aria-disabled={state === 'sending'}>
            {state === 'sending'
              ? t('Sebentar...', 'One moment...')
              : fresh
                ? t('Terkirim', 'Sent')
                : state === 'error'
                  ? t('Coba kirim lagi', 'Try again')
                  : t('Kirim pesannya', 'Send it')}
          </Go>
        </div>
      </div>
      <p className={`sh-note${state === 'error' ? ' sh-oops' : ''}`} role="status">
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
