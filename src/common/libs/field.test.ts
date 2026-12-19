import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fieldProblem } from './field.ts';

test('field kosong atau hanya spasi ditolak', () => {
  assert.equal(fieldProblem(''), 'empty');
  assert.equal(fieldProblem('  \n '), 'empty');
  assert.equal(fieldProblem('', true), 'empty');
  assert.equal(fieldProblem('Dina'), null);
});

test('email harus punya nama, domain, dan akhiran', () => {
  for (const v of ['dina', 'dina@', 'dina@contoh', '@contoh.com', 'dina @contoh.com', 'dina@contoh.', 'a@b@c.com']) assert.equal(fieldProblem(v, true), 'email', v);
  for (const v of ['dina@contoh.com', ' dina+web@mail.contoh.co.id ']) assert.equal(fieldProblem(v, true), null, v);
});
