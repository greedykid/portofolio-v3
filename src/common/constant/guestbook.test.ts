import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRAPS, fieldToStrap, newGuestEntry, strapToField } from './guestbook.ts';

test('warna tali disimpan memakai nilai lama', () => {
  const want = ['bg-indigo-500', 'bg-rose-500', 'bg-amber-500', 'bg-emerald-500', 'bg-pink-500'];
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => strapToField(i)), want);
  want.forEach((v, i) => assert.equal(fieldToStrap(v), i));
  assert.deepEqual(STRAPS.map((s) => s.name[0]), ['Biru', 'Merah', 'Kuning', 'Hijau', 'Pink']);
});

test('nilai lama dan nilai asing tetap dapat warna', () => {
  for (const v of ['bg-purple-500', 'bg-cyan-500', '', 'ngawur', undefined, null, 7]) assert.ok(STRAPS[fieldToStrap(v)], String(v));
});

test('pesan baru tidak pernah membawa email atau foto', () => {
  const user = { uid: 'u1', displayName: 'Ani', email: 'ani@contoh.test', photoURL: 'https://contoh.test/a.png' };
  const entry = newGuestEntry({ name: '  Ani ', message: ' Halo ', strap: 1, uid: user.uid });
  assert.deepEqual(entry, { name: 'Ani', email: '', avatarUrl: '', message: 'Halo', avatarBg: 'bg-rose-500', likes: 0, userId: 'u1' });
  assert.equal(newGuestEntry({ name: 'x'.repeat(200), message: 'y'.repeat(500), strap: 0 }).name.length, 80);
  assert.equal(newGuestEntry({ name: 'a', message: 'b', strap: 0 }).userId, null);
});

test('kolom dan warna pesan baru diizinkan aturan Firestore', () => {
  const rules = readFileSync('firestore.rules', 'utf8');
  for (const k of [...Object.keys(newGuestEntry({ name: 'a', message: 'b', strap: 0 })), 'createdAt']) assert.ok(rules.includes(`'${k}'`), k);
  for (const i of [0, 1, 2, 3, 4]) assert.ok(rules.includes(`'${strapToField(i)}'`));
});
