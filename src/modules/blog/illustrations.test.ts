import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { POST_ART, defaultArt } from './illustrations.ts';

test('tulisan yang ada punya ilustrasi, tulisan baru dapat gambar bawaan', () => {
  for (const f of readdirSync('content/blog')) assert.ok(POST_ART[f.replace('.mdx', '')], f);
  assert.equal(defaultArt('tulisan-baru'), defaultArt('tulisan-baru'));
  assert.notEqual(defaultArt('tulisan-baru'), defaultArt('tulisan-lain'));
  assert.ok(!/NaN|undefined/.test(defaultArt('tulisan-baru') + defaultArt('')));
});
