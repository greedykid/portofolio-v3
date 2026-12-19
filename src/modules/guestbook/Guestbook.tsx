'use client';

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, deleteDoc, doc, increment, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '@/common/libs/firebase';
import { MESSAGE_MAX, NAME_MAX, STRAPS, fieldToStrap, newGuestEntry } from '@/common/constant/guestbook';
import { useLanguage } from '@/common/context/LanguageContext';
import Field, { fieldState } from '@/common/components/shell/Field';
import Go from '@/common/components/shell/Go';
import Split from '@/common/components/shell/Split';
import { isStill } from '@/motion/math';
import GuestCard from './GuestCard';

interface Guest {
  id: string;
  name: string;
  message: string;
  strap: number;
  likes: number;
  userId: string;
  at: Date | null;
}

const GOOGLE = (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12 c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24 c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657 C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36 c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571 c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
  </svg>
);

type Pair = readonly [string, string];
const LIKED = 'guestbook_liked_map_v3';
const text = (v: unknown) => (typeof v === 'string' ? v : '');

export default function Guestbook() {
  const { locale } = useLanguage();
  const en = locale !== 'id';
  const t = (id: string, eng: string) => (en ? eng : id);
  const [user, setUser] = useState<User | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [load, setLoad] = useState<'wait' | 'ok' | 'fail'>(isFirebaseConfigured ? 'wait' : 'fail');
  const [strap, setStrap] = useState(0);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [note, setNote] = useState<Pair | null>(null);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);
  const [hung, setHung] = useState(false);
  const [failed, setFailed] = useState(false);
  const [fresh, setFresh] = useState('');
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const nameBox = useRef<HTMLInputElement>(null);
  const messageBox = useRef<HTMLTextAreaElement>(null);
  const wall = useRef<HTMLDivElement>(null);

  const who = user ? (user.displayName || t('Tamu', 'Guest')) : name;
  const noName = tried && !who.trim() ? t('Namanya diisi dulu, ya.', 'Please add your name first.') : null;
  const noMessage = tried && !message.trim() ? t('Pesannya masih kosong.', 'Your message is still empty.') : null;

  useEffect(() => {
    try {
      setLiked(JSON.parse(localStorage.getItem(LIKED) ?? '{}') ?? {});
    } catch {
      // catatan suka rusak atau diblokir: anggap belum ada
    }
    if (!isFirebaseConfigured) return;
    const offAuth = onAuthStateChanged(auth, setUser, () => {});
    const offList = onSnapshot(
      query(collection(db, 'guestbook'), orderBy('createdAt', 'desc')),
      (snap) => {
        // daftar kosong dari cache berarti servernya belum terjangkau, bukan bukunya kosong
        if (snap.empty && snap.metadata.fromCache) return setLoad('fail');
        setLoad('ok');
        setGuests(
          snap.docs.map((d) => {
            const x = d.data({ serverTimestamps: 'estimate' });
            return {
              id: d.id,
              name: text(x.name) || '?',
              message: text(x.message),
              strap: fieldToStrap(x.avatarBg),
              likes: Math.max(0, Number(x.likes) || 0),
              userId: text(x.userId),
              at: d.metadata.hasPendingWrites ? null : (x.createdAt?.toDate?.() ?? null),
            };
          })
        );
      },
      () => setLoad('fail')
    );
    return () => {
      offAuth();
      offList();
    };
  }, []);

  useEffect(() => {
    if (!fresh) return;
    if (window.innerWidth <= 820) wall.current?.querySelector('.gb-new')?.scrollIntoView({ block: 'center', behavior: isStill() ? 'auto' : 'smooth' });
    const id = setTimeout(() => setFresh(''), 1500);
    return () => clearTimeout(id);
  }, [fresh]);

  useEffect(() => {
    if (!hung) return;
    const id = setTimeout(() => setHung(false), 2600);
    return () => clearTimeout(id);
  }, [hung]);

  const login = async () => {
    setNote(null);
    setFailed(false);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      setNote(
        code === 'auth/popup-blocked'
          ? ['Jendela loginnya diblokir browser. Izinkan pop-up, lalu coba lagi.', 'Your browser blocked the sign-in window. Allow pop-ups and try again.']
          : ['Belum bisa masuk dengan Google. Tulis namamu saja dulu, ya.', 'Google sign-in isn’t working right now. You can just type your name.']
      );
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || hung) return;
    setFailed(false);
    setNote(null);
    if (!who.trim() || !message.trim()) {
      setTried(true);
      (who.trim() ? messageBox : nameBox).current?.focus();
      return;
    }
    if (!isFirebaseConfigured) {
      setNote(['Buku tamunya sedang tidak bisa diisi. Coba lagi nanti, ya.', 'The guestbook can’t take messages right now. Please try again later.']);
      setFailed(true);
      return;
    }
    setTried(false);
    setBusy(true);
    // tanpa koneksi, Firestore menunggu terus tanpa memberi kabar
    const slow = setTimeout(() => {
      setNote(['Koneksinya lambat. Pesanmu masih dicoba dikirim, jangan tutup halamannya dulu.', 'Slow connection. Still sending your message, so keep this page open.']);
    }, 8000);
    // kartunya langsung turun, lalu hilang lagi kalau ternyata gagal dikirim
    const ref = doc(collection(db, 'guestbook'));
    setFresh(ref.id);
    try {
      await setDoc(ref, { ...newGuestEntry({ name: who, message, strap, uid: user?.uid }), createdAt: serverTimestamp() });
      setMessage('');
      setHung(true);
      setNote(['Sip, kartumu sudah digantung. Makasih sudah mampir!', 'Done, your card is up. Thanks for stopping by!']);
    } catch {
      setFailed(true);
      setNote(['Pesannya gagal dikirim. Tulisanmu masih ada di sini, coba kirim lagi sebentar lagi.', 'Your message didn’t go through. It’s still here, so try again in a moment.']);
    } finally {
      clearTimeout(slow);
      setBusy(false);
    }
  };

  const saveLiked = (id: string, on: boolean) =>
    setLiked((old) => {
      const now = { ...old, [id]: on };
      try {
        localStorage.setItem(LIKED, JSON.stringify(now));
      } catch {
        // penyimpanan diblokir: tanda suka hanya berlaku selama halaman terbuka
      }
      return now;
    });

  const like = async (id: string) => {
    const on = !liked[id];
    saveLiked(id, on);
    try {
      await updateDoc(doc(db, 'guestbook', id), { likes: increment(on ? 1 : -1) });
    } catch {
      saveLiked(id, !on);
    }
  };

  const remove = async (id: string) => {
    setFailed(false);
    try {
      await deleteDoc(doc(db, 'guestbook', id));
      setNote(['Kartumu sudah dihapus.', 'Your card is gone.']);
    } catch {
      setNote(['Kartunya belum bisa dihapus. Coba lagi nanti, ya.', 'Couldn’t delete the card. Please try again later.']);
    }
  };

  const day = (d: Date | null) =>
    d ? d.toLocaleDateString(en ? 'en-US' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : t('Barusan', 'Just now');

  return (
    <section className="gb sh-view">
      <h1 className="sr-only">{t('Buku tamu', 'Guestbook')}</h1>
      <div className="sh-grid">
        <form className="gb-form" onSubmit={submit} noValidate style={{ '--tw': STRAPS[strap].color } as CSSProperties}>
          <p className="sh-say">
            <Split text={t('Mumpung sudah mampir, gantung juga kartu namamu di sini.', 'You’re already here, so hang your name up too.')} />
          </p>
          {!user && isFirebaseConfigured && (
            <>
              <Go full className="gb-google" onClick={login} before={GOOGLE}>
                {t('Masuk dengan Google', 'Sign in with Google')}
              </Go>
              <p className="sh-mute gb-why">{t('Biar kartunya bisa kamu hapus lagi.', 'So you can delete your card later.')}</p>
              <p className="gb-or">{t('atau tulis nama saja', 'or just type your name')}</p>
            </>
          )}
          <div className="sh-form">
            {user ? (
              <div className="sh-wide gb-user">
                <span>
                  {t('Masuk sebagai', 'Signed in as')} <b>{who}</b>
                </span>
                <button type="button" className="sh-t" onClick={() => signOut(auth).catch(() => {})}>
                  {t('Keluar', 'Sign out')}
                </button>
              </div>
            ) : (
              <Field id="gb-name" label={t('Nama kamu', 'Your name')} wide error={noName}>
                <input
                  {...fieldState('gb-name', noName)}
                  ref={nameBox}
                  type="text"
                  maxLength={NAME_MAX}
                  autoComplete="name"
                  placeholder=" "
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Field>
            )}
            <Field
              id="gb-message"
              label={t('Pesannya', 'Your message')}
              wide
              error={noMessage}
              foot={
                <div className="gb-left">
                  {t(`Sisa ${MESSAGE_MAX - message.length} huruf`, `${MESSAGE_MAX - message.length} characters left`)}
                  <i style={{ '--p': message.length / MESSAGE_MAX } as CSSProperties} />
                </div>
              }
            >
              <textarea
                {...fieldState('gb-message', noMessage)}
                ref={messageBox}
                rows={3}
                maxLength={MESSAGE_MAX}
                placeholder=" "
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </Field>
            <div className="sh-wide gb-cols" role="radiogroup" aria-label={t('Warna tali', 'Strap colour')}>
              <p aria-hidden="true">{t('Warna', 'Colour')}</p>
              {STRAPS.map((s, i) => (
                <label key={s.field} style={{ '--c': s.color, '--x': s.text, '--r': s.radius } as CSSProperties}>
                  <input type="radio" name="strap" checked={i === strap} onChange={() => setStrap(i)} aria-label={s.name[en ? 1 : 0]} />
                  <i />
                </label>
              ))}
            </div>
            <div className="sh-send">
              <Go main full type="submit" state={busy ? 'wait' : hung ? 'ok' : undefined} aria-disabled={busy}>
                {busy ? t('Sebentar...', 'One moment...') : hung ? t('Sudah digantung', 'It’s up') : failed ? t('Coba gantung lagi', 'Try again') : t('Gantung kartunya', 'Hang it up')}
              </Go>
            </div>
          </div>
          <p className={`sh-note${failed ? ' sh-oops' : ''}`} role="status">
            {note?.[en ? 1 : 0]}
          </p>
        </form>
        <div ref={wall} className="gb-wall" aria-busy={load === 'wait'}>
          <GuestCard
            draft
            en={en}
            strap={strap}
            tag={t('Kartu kamu', 'Your card')}
            name={who || t('Nama kamu', 'Your name')}
            message={message || t('Pesanmu muncul di sini.', 'Your message shows up here.')}
          />
          {guests.map((g) => (
            <GuestCard
              key={g.id}
              en={en}
              strap={g.strap}
              name={g.name}
              message={g.message}
              date={day(g.at)}
              likes={g.likes}
              liked={liked[g.id]}
              fresh={g.id === fresh}
              onLike={() => like(g.id)}
              onDelete={user && g.userId === user.uid ? () => remove(g.id) : undefined}
            />
          ))}
          {!guests.length && (
            <p className="gb-empty">
              {load === 'wait'
                ? t('Mengambil kartu tamu...', 'Fetching the cards...')
                : load === 'fail'
                  ? t('Kartu tamunya belum bisa dimuat. Coba muat ulang halamannya nanti, ya.', 'The cards can’t be loaded right now. Please reload the page later.')
                  : t('Belum ada kartu. Kamu bisa jadi yang pertama.', 'No cards yet. You could be the first.')}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
