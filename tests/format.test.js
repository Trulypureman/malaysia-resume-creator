import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, tidy, join, lines, wordCount, fmtMonth, fmtDate, range, cleanUrl, fileBase } from '../src/shared/format.js';

test('esc escapes HTML special characters', () => {
  assert.equal(esc('<a href="x">&\''), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
});

test('esc handles null and undefined as empty string', () => {
  assert.equal(esc(null), '');
  assert.equal(esc(undefined), '');
});

test('tidy trims and coerces non-strings', () => {
  assert.equal(tidy('  hi  '), 'hi');
  assert.equal(tidy(null), '');
  assert.equal(tidy(42), '42');
});

test('join trims items and drops empties', () => {
  assert.equal(join(['a ', '', ' b', null], ' | '), 'a | b');
  assert.equal(join([], ' | '), '');
});

test('lines strips bullet prefixes and blank lines', () => {
  assert.deepEqual(lines('• Led team\n\n- Built app\n  * Shipped'), ['Led team', 'Built app', 'Shipped']);
  assert.deepEqual(lines(''), []);
});

test('wordCount counts whitespace-separated tokens', () => {
  assert.equal(wordCount('one two  three'), 3);
  assert.equal(wordCount(''), 0);
  assert.equal(wordCount(null), 0);
});

test('fmtMonth formats yyyy-mm, passes other values through', () => {
  assert.equal(fmtMonth('2024-03'), 'Mar 2024');
  assert.equal(fmtMonth(' Jan 2025 '), 'Jan 2025');
  assert.equal(fmtMonth(''), '');
});

test('fmtDate formats yyyy-mm-dd, passes other values through', () => {
  assert.equal(fmtDate('2023-11-05'), '5 Nov 2023');
  assert.equal(fmtDate('ongoing'), 'ongoing');
});

test('range joins with en dash, skipping empties', () => {
  assert.equal(range('Jan 2020', 'Dec 2022'), 'Jan 2020 – Dec 2022');
  assert.equal(range('Jan 2020', ''), 'Jan 2020');
  assert.equal(range('', ''), '');
});

test('cleanUrl strips protocol, www and trailing slashes', () => {
  assert.equal(cleanUrl('https://www.example.com/a/'), 'example.com/a');
  assert.equal(cleanUrl('http://site.com//'), 'site.com');
});

test('fileBase slugifies name and falls back to My', () => {
  assert.equal(fileBase('Ali bin Hassan!'), 'Ali_bin_Hassan_Resume');
  assert.equal(fileBase('   '), 'My_Resume');
});
