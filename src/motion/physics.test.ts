import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLanyard } from './lanyard.ts';
import { createToys, letterFloor, type Pt } from './toys.ts';

/** Angka acak yang bisa diulang, supaya kegagalan bisa dilacak. */
const seeded = (s: number) => () => {
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
  return s / 4294967296;
};

for (const [w, h] of [[1440, 900], [390, 844], [320, 640], [1920, 1080]])
  test(`tali diam dalam 6 detik di ${w}x${h}`, () => {
    const l = createLanyard();
    l.resize(w, h);
    l.drop();
    for (let i = 0; i < 6000 / 16; i++) l.step();
    const r = l.rest();
    for (let i = 0; i < 60; i++) {
      l.step();
      assert.ok(Math.abs(l.card.x - r.x) < 6, `x ${l.card.x} vs ${r.x}`);
      assert.ok(Math.hypot(l.card.x - l.card.px, l.card.y - l.card.py) < 0.1);
    }
    for (const p of l.rope) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
  });

test('kartu mengikuti tarikan lalu tidak terlempar keluar layar', () => {
  const l = createLanyard();
  l.resize(1440, 900);
  l.settle();
  l.grab(l.card.x, l.card.y);
  l.move(500, 700);
  for (let i = 0; i < 60; i++) l.step();
  assert.ok(Math.hypot(l.card.x - 500, l.card.y - 700) < 40);
  l.release();
  for (let i = 0; i < 600; i++) {
    l.step();
    assert.ok(l.card.x > -300 && l.card.x < 1740 && l.card.y < 1500);
  }
  assert.ok(Math.abs(l.card.x - l.rest().x) < 4);
});

test('kartu selesai berbalik setelah diklik', () => {
  const l = createLanyard();
  l.resize(390, 844);
  l.settle();
  l.flip();
  for (let i = 0; i < 300; i++) l.step();
  assert.ok(Math.abs(l.turn - 180) < 2);
  l.flip();
  for (let i = 0; i < 300; i++) l.step();
  assert.ok(Math.abs(l.turn) < 2);
});

const world = (seed: number) => {
  const z = 239;
  const base = 820;
  let x = 30;
  const letters: Pt[][] = [];
  for (const c of 'Webdev&IT') {
    letters.push(...letterFloor(c, x, base, z));
    x += z * (c === 'W' ? 0.9 : 0.55);
  }
  return createToys({ w: 1440, base, letters, unit: z, count: 5, spread: [0.3, 0.34], rnd: seeded(seed) });
};
const vertices = (t: ReturnType<typeof createToys>) => t.bodies.flatMap((b) => b.v);

for (const seed of [1, 7, 42, 99, 2026])
  test(`lima bentuk tidur dalam 10 detik dan tidak menembus lantai, acakan ${seed}`, () => {
    const t = world(seed);
    assert.equal(t.bodies.length, 5);
    let ms = 0;
    while (t.awake && ms < 10000) {
      t.step(16);
      ms += 16;
    }
    assert.equal(t.awake, false, 'masih bergerak');
    for (const [x, y] of vertices(t)) assert.ok(x > -4 && x < 1444 && y < 824, `keluar di ${x},${y}`);
  });

test('bentuk yang ditarik mengikuti titik pegang', () => {
  const t = world(7);
  t.settle();
  const b = t.bodies[0];
  t.grab(0, b.x + 5, b.y - 5);
  t.move(700, 300);
  for (let i = 0; i < 120; i++) t.step(16);
  const p = t.heldPoint()!;
  assert.ok(Math.hypot(p[0] - 700, p[1] - 300) < 2, `${p}`);
  t.release();
  for (let i = 0; i < 700 && t.awake; i++) t.step(16);
  assert.equal(t.awake, false);
});
