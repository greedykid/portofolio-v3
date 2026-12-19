import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addVisit, inOrder } from './visits.ts';

const visit = { day: '2026-12-19', path: '/blog/a.b', browser: 'Chrome', device: 'Desktop', os: 'Linux', newVisitor: true, newSession: true };

test('kunjungan pertama membuat catatan hari itu', () => {
  assert.deepEqual(addVisit(null, visit), {
    date: '2026-12-19', pageviews: 1, visitors: 1, sessions: 1,
    pages: { '/blog/a.b': 1 }, browsers: { Chrome: 1 }, devices: { Desktop: 1 }, operatingSystems: { Linux: 1 },
  });
});

test('kunjungan berikutnya menambah, bukan menulis ulang jadi satu', () => {
  let day = addVisit(null, visit);
  day = addVisit(day, { ...visit, newVisitor: false, newSession: false });
  day = addVisit(day, { ...visit, path: '/', browser: 'Firefox', newSession: false });
  assert.equal(day.pageviews, 3);
  assert.equal(day.visitors, 2);
  assert.equal(day.sessions, 1);
  assert.deepEqual(day.pages, { '/blog/a.b': 2, '/': 1 });
  assert.deepEqual(day.browsers, { Chrome: 2, Firefox: 1 });
});

test('catatan lama yang tidak lengkap tetap bisa ditambah', () => {
  const day = addVisit({ date: '2026-12-19', pageviews: 4 }, visit);
  assert.equal(day.pageviews, 5);
  assert.equal(day.visitors, 1);
  assert.deepEqual(day.pages, { '/blog/a.b': 1 });
});

test('halaman kedua yang dibuka saat catatan pertama belum selesai tidak dihitung pengunjung baru', async () => {
  const queue = inOrder();
  let known = false;
  const seen: boolean[] = [];
  const job = async () => {
    const isNew = !known;
    await new Promise((r) => setTimeout(r, 5));
    known = true;
    seen.push(isNew);
  };
  await Promise.all([queue(job), queue(job)]);
  assert.deepEqual(seen, [true, false]);
});

test('satu catatan yang gagal tidak menghentikan catatan berikutnya', async () => {
  const queue = inOrder();
  await assert.rejects(queue(() => Promise.reject(new Error('putus'))));
  assert.equal(await queue(async () => 7), 7);
});
