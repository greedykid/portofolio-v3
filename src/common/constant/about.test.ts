import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PROJECT_NAMES } from './nav.ts';
import { TECH, TECH_GROUPS } from './tech.ts';
import { GEAR } from './setup.ts';
import { CERTIFICATES } from './certificates.ts';

test('setiap teknologi menunjuk proyek yang ada', () => {
  assert.deepEqual(TECH_GROUPS.map((g) => g.items.length), [12, 6, 7]);
  assert.equal(new Set(TECH.map((t) => t.name)).size, 25);
  for (const t of TECH) {
    assert.ok(existsSync(`public/images/tech/${t.logo}`), `logo ${t.name}`);
    assert.ok(t.note[0] && t.note[1], `penjelasan ${t.name}`);
  }
  for (const t of TECH) for (const id of t.projects) assert.ok(PROJECT_NAMES[id], `${t.name}: ${id}`);
});

test('nomor sertifikat sesuai yang tercetak dan gambarnya ada', () => {
  assert.deepEqual(CERTIFICATES.map((c) => c.number).sort(), ['250364', '273573', '359981', '393074', '519006', '561586', '661257', '949696']);
  for (const c of CERTIFICATES)
    if (c.pdf) for (const n of [1, 2]) assert.ok(existsSync(`public/images/certificates/${c.number}-${n}.webp`), c.number);
});

test('meja kerja berisi 15 barang dalam tiga kelompok', () => {
  assert.equal(GEAR.length, 3);
  assert.equal(GEAR.flatMap((g) => g.items).length, 15);
});
