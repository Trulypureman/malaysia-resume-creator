import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenize, extractKeywords, hasTerm, STOP, KNOWN } from '../src/features/ats/keywords.js';
import { analyze, WEAK_OPENERS } from '../src/features/ats/score.js';
import { setState, blankState } from '../src/shared/state.js';

test('tokenize lowercases and returns empty array for empty input', () => {
  assert.deepEqual(tokenize(''), []);
  assert.deepEqual(tokenize('SQL & Python, v2.1'), ['sql', 'python', 'v2.1']);
});

test('extractKeywords picks up repeated bigrams and known tools', () => {
  const jd = 'We need project management skills. The project management role requires SQL. Good project management experience preferred.';
  const kws = extractKeywords(jd);
  assert.ok(Array.isArray(kws));
  assert.ok(kws.includes('project management'));
  assert.ok(kws.includes('sql'));
  assert.ok(kws.length <= 25);
  // stop words never surface as keywords
  kws.forEach(k => assert.ok(!STOP.has(k)));
});

test('extractKeywords returns empty array for empty input', () => {
  assert.deepEqual(extractKeywords(''), []);
});

test('extractKeywords ranks a frequent term above a one-off known tool', () => {
  const jd = 'audit audit audit audit audit payroll';
  const kws = extractKeywords(jd);
  assert.ok(kws.indexOf('audit') < kws.indexOf('payroll'));
});

test('hasTerm matches whole words, plurals and hyphenated phrases', () => {
  assert.ok(hasTerm('Strong leadership skills required', 'skill'));
  assert.ok(hasTerm('Experience with Power BI dashboards', 'power bi'));
  assert.ok(!hasTerm('controller', 'control'));
  assert.ok(!hasTerm('anything', ''));
});

test('analyze returns score in range and checks with consistent shape', () => {
  const text = 'Led a team of 4 developers. Built 3 APIs in Node.js. Increased test coverage 45%. Reduced deploy time 30%. Launched 2 products on schedule. Automated reporting saving 6 hours weekly.';
  const r = analyze(text);
  assert.ok(r.score >= 0 && r.score <= 100);
  assert.ok(Array.isArray(r.checks) && r.checks.length > 10);
  r.checks.forEach(c => {
    assert.equal(typeof c.ok, 'boolean');
    assert.equal(typeof c.w, 'number');
    assert.equal(typeof c.title, 'string');
    assert.equal(typeof c.tip, 'string');
  });
});

test('analyze flags missing contact details on blank state', () => {
  const r = analyze('word '.repeat(300));
  const contact = r.checks.find(c => c.title.startsWith('Name, email'));
  assert.ok(contact);
  assert.equal(contact.ok, false);
});

test('analyze penalises thin and weak-verb bullets via state', () => {
  setState(Object.assign(blankState(), {
    exp: [{ id: 1, position: 'Dev', company: 'X', from: '2020-01', to: '2022-01', current: false, bullets: 'Responsible for things' }],
  }));
  const r = analyze('word '.repeat(300));
  const verbs = r.checks.find(c => c.title === 'Strong action verbs');
  assert.equal(verbs.ok, false);
  assert.match(verbs.tip, /weak/);
});

test('WEAK_OPENERS matches weak starters only', () => {
  assert.ok(WEAK_OPENERS.test('Responsible for daily reporting'));
  assert.ok(WEAK_OPENERS.test('Helped with migration'));
  assert.ok(!WEAK_OPENERS.test('Led a team of 5'));
});
