import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fold, isRepo, monthsOf, pageKey, perSquare, sumBy, wallLayout } from './statsView.ts';

test('alamat halaman dirangkum ke bagian situsnya', () => {
  assert.equal(pageKey('/'), 'home');
  assert.equal(pageKey('/projects/gegares'), 'projects');
  assert.equal(pageKey('/blog/a.b'), 'blog');
  assert.equal(pageKey('/ngawur'), 'other');
  assert.equal(pageKey('/constructor'), 'other');
});

test('jumlah digabung lintas hari dan diurutkan dari yang terbanyak', () => {
  const days: Record<string, number>[] = [{ '/': 1, '/blog/a': 2 }, { '/blog/b': 3 }];
  assert.deepEqual(sumBy(days, pageKey), [['blog', 5], ['home', 1]]);
});

test('sisa daftar dilipat jadi satu di ujung tanpa mengubah totalnya', () => {
  const list: [string, number][] = [['a', 9], ['other', 5], ['b', 4], ['c', 3], ['d', 1]];
  assert.deepEqual(fold(list, 4), [['a', 9], ['b', 4], ['c', 3], ['other', 6]]);
  assert.deepEqual(fold([['a', 2], ['b', 1]], 4), [['a', 2], ['b', 1]]);
  assert.deepEqual(fold([['other', 2], ['b', 1]], 4), [['b', 1], ['other', 2]]);
});

test('nilai satu kotak naik supaya jumlah kotaknya tetap wajar', () => {
  assert.equal(perSquare(0), 1);
  assert.equal(perSquare(420), 1);
  assert.equal(perSquare(421), 2);
  assert.equal(perSquare(3900), 10);
  for (const n of [1e5, 1e7, 1e9]) assert.ok(n / perSquare(n) <= 420);
});

test('kalender memuat setiap bulan sampai hari terakhir, juga saat ganti tahun', () => {
  const m = monthsOf('2026-11-16', '2027-02-03');
  assert.deepEqual(m.map((x) => [x.key, x.days, x.lead]), [['2026-11', 30, 6], ['2026-12', 31, 1], ['2027-01', 31, 4], ['2027-02', 28, 0]]);
});

test('kotak di dinding tidak pernah keluar dari lebarnya', () => {
  for (const w of [280, 350, 728, 960, 1376, 1860])
    for (const n of [1, 2, 4, 8]) {
      const counts = Array.from({ length: n }, (_, i) => 1 + i * 17);
      const { boxes, size, height } = wallLayout(counts, w);
      boxes.forEach((b, i) => {
        assert.ok(b.x + b.cols * (size + 3) - 3 <= w, `${w}/${n}`);
        assert.ok(b.rows * b.cols >= counts[i]);
        assert.ok(b.y >= 0 && b.y + b.rows * (size + 3) <= height + 3);
      });
    }
});

test('hanya repositori buatan sendiri yang lengkap datanya yang dipakai', () => {
  assert.ok(isRepo({ name: 'a', fork: false, pushed_at: '2026-12-19T01:00:00Z', language: null }));
  assert.ok(!isRepo({ name: 'a', fork: true, pushed_at: '2026-12-19T01:00:00Z' }));
  assert.ok(!isRepo({ name: 'a', fork: false, pushed_at: null }));
  assert.ok(!isRepo(null));
});
