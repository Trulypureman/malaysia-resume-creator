import test from 'node:test';
import assert from 'node:assert/strict';
import { blankState, normalise, newEntry } from '../src/shared/state.js';
import { ENTRY_TYPES, ORDERS } from '../src/shared/config.js';

test('blankState has fresh arrays and default flags', () => {
  const s = blankState();
  assert.equal(s.v, 3);
  assert.equal(s.template, 'classic');
  assert.equal(s.f.nationality, 'Malaysian');
  assert.equal(s.f.showParticulars, false);
  assert.deepEqual(s.hard, []);
  assert.deepEqual(s.order, [...ORDERS.experienced]);
  assert.equal(s.exp.length, 1);
  assert.equal(s.proj.length, 0);
});

test('new initialises every schema field with correct type', () => {
  const e = newEntry('exp');
  assert.equal(typeof e.id, 'number');
  assert.equal(e.position, '');
  assert.equal(e.current, false);
  const l = newEntry('lang');
  assert.equal(l.language, '');
});

test('two newEntry calls get distinct entry objects', () => {
  const a = newEntry('proj'), b = newEntry('proj');
  assert.notEqual(a, b);
  assert.equal(a.name, '');
});

test('normalise returns blank-like state for empty input', () => {
  const s = normalise(null);
  assert.equal(s.template, 'classic');
  assert.deepEqual(s.hard, []);
  assert.deepEqual(s.order, [...ORDERS.experienced]);
});

test('normalise fills missing fields and completes order', () => {
  const s = normalise({ order: ['exp'], template: 'modern', hard: ['SQL'] });
  assert.equal(s.template, 'modern');
  assert.deepEqual(s.hard, ['SQL']);
  assert.ok(s.order.includes('exp') && s.order.includes('ref'));
  assert.equal(new Set(s.order).size, s.order.length);
  assert.equal(s.f.nationality, 'Malaysian');
});

test('normalise filters bad values and resets invalid template', () => {
  const s = normalise({
    template: 'fancy',
    hard: ['SQL', 42, null],
    soft: 'not an array',
    exp: [{ id: '7', position: 'Dev' }, 'junk', null],
    jd: 123,
  });
  assert.equal(s.template, 'classic');
  assert.deepEqual(s.hard, ['SQL']);
  assert.deepEqual(s.soft, []);
  assert.equal(s.exp.length, 1);
  assert.equal(s.exp[0].id, 7);
  assert.equal(s.exp[0].position, 'Dev');
  assert.equal(s.exp[0].company, '');
  assert.equal(s.jd, '');
});

test('ENTRY_TYPES entries always exist as arrays after normalise', () => {
  const s = normalise({ exp: null, edu: 'oops' });
  ENTRY_TYPES.forEach(t => assert.ok(Array.isArray(s[t])));
});
