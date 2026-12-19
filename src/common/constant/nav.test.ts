import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NAV, MORE, pageInfo } from './nav.ts';

test('halaman anak menyalakan menu induknya', () => {
  assert.equal(pageInfo('/projects/gegares').parent, '/projects');
  assert.equal(pageInfo('/blog/dasar-it-support').parent, '/blog');
  assert.equal(pageInfo('/setup').parent, '/about');
  assert.equal(pageInfo('/setup').title[0], 'Meja kerja');
});

test('setiap menu menemukan dirinya sendiri', () => {
  for (const n of NAV) {
    assert.equal(pageInfo(n.href).title[0], n.title[0]);
    assert.equal(pageInfo(n.href).nested, false);
  }
  for (const m of MORE) assert.equal(pageInfo(m.href).title[0], m.title[0]);
});

test('alamat asing dan garis miring di akhir tidak error', () => {
  assert.equal(pageInfo('/tidak-ada').parent, '/');
  assert.equal(pageInfo('/projects/').nested, false);
  assert.equal(pageInfo('/projectsx').parent, '/');
});
