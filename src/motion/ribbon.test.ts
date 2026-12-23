import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ribbon } from './ribbon.ts';

test('pita lurus ke atas dibaca per jarak dari kartu', () => {
  const r = ribbon([{ x: 10, y: 100 }, { x: 10, y: 60 }, { x: 10, y: 0 }]);
  assert.equal(r.length, 100);
  assert.deepEqual(r.at(70), { x: 10, y: 30, a: 0 });
  // mundur lagi setelah membaca ujung atas
  assert.equal(r.at(20).y, 80);
});

test('jarak di luar pita ditahan di ujungnya', () => {
  const r = ribbon([{ x: 0, y: 50 }, { x: 0, y: 0 }]);
  assert.equal(r.at(-10).y, 50);
  assert.equal(r.at(999).y, 0);
});

test('titik yang bertumpuk tidak menghasilkan NaN', () => {
  const p = ribbon([{ x: 5, y: 5 }, { x: 5, y: 5 }, { x: 5, y: 5 }]).at(3);
  assert.ok([p.x, p.y, p.a].every(Number.isFinite));
});
