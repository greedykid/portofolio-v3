import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NAV, MORE, PROJECT_NAMES, pageInfo } from './nav.ts';
import { PROJECTS } from './projects.ts';
import { PROJECT_ART } from '../../modules/projects/illustrations.ts';
import { existsSync } from 'node:fs';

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
  assert.equal(pageInfo('/tidak-ada').title[0], 'Nyasar');
  assert.equal(pageInfo('/').title[0], 'Beranda');
  assert.equal(pageInfo('/projects/').nested, false);
  assert.equal(pageInfo('/projectsx').parent, '/');
});

test('nama, ilustrasi, dan gambar proyek lengkap', () => {
  assert.deepEqual(Object.entries(PROJECT_NAMES), PROJECTS.map((p) => [p.id, [...p.card.name]]));
  for (const p of PROJECTS) {
    assert.ok(PROJECT_ART[p.id], p.id);
    for (const i of p.card.images) if (i !== 'erd') assert.ok(existsSync(`public${i.src}`), i.src);
  }
  assert.equal(pageInfo('/projects/gegares').title[0], 'GEGARES');
  assert.equal(pageInfo('/projects/gegares').no, '02');
});

test('domain yang mati tidak ditautkan', () => {
  assert.ok(!JSON.stringify(PROJECTS).includes('gegares.shop'));
});
