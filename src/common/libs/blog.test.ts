import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAllPosts, getPostBySlug } from './blog.ts';

test('bahasa kode di artikel sampai ke pewarna', async () => {
  const post = await getPostBySlug('optimasi-query-mysql');
  assert.match(post!.content, /<figcaption><span>SQL<\/span>/);
  assert.match(post!.content, /<span class="k">CREATE<\/span>/);
  assert.equal(post!.headings.length, 5);
});

test('daftar tulisan urut dari yang terbaru', async () => {
  const dates = (await getAllPosts()).map((p) => p.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.equal(dates.length, 4);
});
