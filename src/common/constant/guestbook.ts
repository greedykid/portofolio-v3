import type { Pair } from './nav.ts';

/** Warna tali kartu tamu. `field` adalah nilai lama di kolom avatarBg yang diizinkan aturan Firestore. */
export const STRAPS: { field: string; color: string; text: string; name: Pair; radius: string }[] = [
  { field: 'bg-indigo-500', color: '#1236ff', text: '#fff', name: ['Biru', 'Blue'], radius: '0' },
  { field: 'bg-rose-500', color: '#ff4420', text: '#0f0f11', name: ['Merah', 'Red'], radius: '50%' },
  { field: 'bg-amber-500', color: '#ffb60f', text: '#0f0f11', name: ['Kuning', 'Yellow'], radius: '0 100% 0 0' },
  { field: 'bg-emerald-500', color: '#05b843', text: '#0f0f11', name: ['Hijau', 'Green'], radius: '50% 50% 0 0' },
  { field: 'bg-pink-500', color: '#ff9aee', text: '#0f0f11', name: ['Pink', 'Pink'], radius: '100% 0 0 0' },
];

export const NAME_MAX = 28;
export const MESSAGE_MAX = 160;

export const strapToField = (i: number) => (STRAPS[i] ?? STRAPS[0]).field;

/** Warna yang tidak punya padanan (ungu, cyan, atau nilai asing) tetap dapat tali. */
export function fieldToStrap(v: unknown): number {
  const i = STRAPS.findIndex((s) => s.field === v);
  if (i >= 0) return i;
  return v === 'bg-purple-500' ? 4 : 0;
}

/** Isi dokumen pesan baru. Email dan foto sengaja kosong karena pesan bisa dibaca siapa saja. */
export const newGuestEntry = (o: { name: string; message: string; strap: number; uid?: string | null }) => ({
  name: o.name.trim().slice(0, 80),
  email: '',
  avatarUrl: '',
  message: o.message.trim().slice(0, MESSAGE_MAX),
  avatarBg: strapToField(o.strap),
  likes: 0,
  userId: o.uid ?? null,
});
