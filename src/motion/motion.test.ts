import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hash } from './math.ts';
import { nextOrder } from './shuffle.ts';
import { createFlow } from './flow.ts';
import { wipeClock } from './wipe.ts';

test('hash tetap dan selalu di antara 0 dan 1', () => {
  for (let i = -50; i < 50; i++) {
    const v = hash(i, i * 3);
    assert.ok(v >= 0 && v < 1);
    assert.equal(v, hash(i, i * 3));
  }
});

test('logo selalu memindahkan paling sedikit tiga bentuk', () => {
  let cur = [0, 1, 2, 3];
  for (let i = 0; i < 200; i++) {
    const to = nextOrder(cur);
    assert.deepEqual([...to].sort(), [0, 1, 2, 3]);
    assert.ok(to.filter((v, k) => v !== cur[k]).length >= 3);
    cur = to;
  }
});

test('jejak padam kurang dari 2,5 detik dan tidak meledak', () => {
  const f = createFlow();
  f.resize(120, 70);
  for (let i = 0; i < 30; i++) {
    f.stamp(20 + i * 2, 30, 3.9, 1, 90, 10);
    f.step(1 / 60);
  }
  assert.ok(f.live);
  let t = 0;
  while (f.live && t < 5) {
    f.step(1 / 60);
    t += 1 / 60;
    for (let i = 0; i < 120; i += 7) assert.ok(Number.isFinite(f.at(i, 30)) && f.at(i, 30) <= 1.01);
  }
  assert.ok(t < 2.5, `padam setelah ${t}`);
});

test('transisi menunggu halaman siap sebelum membuka', () => {
  assert.equal(wipeClock(5000, false), 780);
  assert.equal(wipeClock(300, false), 300);
  assert.equal(wipeClock(900, true), 900);
});
