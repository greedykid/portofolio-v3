import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addVisit, dayKey, inOrder, readAgent } from './visits.ts';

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

test('hari berganti menurut WIB', () => {
  assert.equal(dayKey(new Date('2026-12-19T16:59:00Z')), '2026-12-19');
  assert.equal(dayKey(new Date('2026-12-19T17:00:00Z')), '2026-12-20');
});

test('perangkat dikenali dari user agent', () => {
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ';
  const win = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
  const droid = 'Mozilla/5.0 (Linux; Android 15; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
  const cek = (ua: string, touch = 0) => Object.values(readAgent(ua, touch)).join(' ');
  assert.equal(cek(iphone + 'Version/18.0 Mobile/15E148 Safari/604.1', 5), 'Safari iOS Mobile');
  assert.equal(cek(iphone + 'CriOS/140.0.0.0 Mobile/15E148 Safari/604.1', 5), 'Chrome iOS Mobile');
  assert.equal(cek(mac), 'Safari macOS Desktop');
  assert.equal(cek(mac, 5), 'Safari iOS Tablet'); // iPad menyamar sebagai Mac
  assert.equal(cek(win), 'Chrome Windows Desktop');
  assert.equal(cek(win + ' Edg/140.0.0.0'), 'Edge Windows Desktop');
  assert.equal(cek(win + ' OPR/120.0.0.0'), 'Opera Windows Desktop');
  assert.equal(cek(droid, 5), 'Chrome Android Mobile');
});
