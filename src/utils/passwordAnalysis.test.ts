import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePassword } from './passwordAnalysis';
import { generateSecurePassword } from './cryptoUtils';

test('Scenario 10: handles empty password input safely', () => {
  const res = analyzePassword('');
  assert.equal(res.isEmpty, true);
  assert.equal(res.score, 0);
  assert.equal(res.classification, 'Awaiting Input');
  assert.equal(res.passedCount, 0);
  assert.equal(res.checklist.length, 9);
});

test('Scenario 1: evaluates very short password as Very Weak', () => {
  const res = analyzePassword('a1!');
  assert.equal(res.isEmpty, false);
  assert.equal(res.classification, 'Very Weak');
  assert.ok(res.score < 25);
  assert.equal(res.checklist.find((c) => c.id === 'min-length')?.passed, false);
  assert.ok(res.recommendations.some((r) => r.toLowerCase().includes('length') || r.toLowerCase().includes('characters')));
});

test('Scenario 2: flags password containing only lowercase letters', () => {
  const res = analyzePassword('onlylowercase');
  assert.equal(res.checklist.find((c) => c.id === 'lowercase')?.passed, true);
  assert.equal(res.checklist.find((c) => c.id === 'uppercase')?.passed, false);
  assert.equal(res.checklist.find((c) => c.id === 'numbers')?.passed, false);
  assert.equal(res.checklist.find((c) => c.id === 'special')?.passed, false);
  assert.ok(res.weaknesses.some((w) => w.includes('uppercase')));
});

test('Scenario 3: flags predictable sequences and keyboard walks', () => {
  const seq = analyzePassword('abcd1234qwerty');
  assert.equal(seq.checklist.find((c) => c.id === 'no-sequences')?.passed, false);
  assert.ok(seq.score < 45);
  assert.ok(seq.recommendations.some((r) => r.toLowerCase().includes('predictable')));
});

test('Scenario 4: flags repeated character sequences despite length', () => {
  const rep = analyzePassword('aaaaaaaaaaaa');
  assert.equal(rep.checklist.find((c) => c.id === 'min-length')?.passed, true);
  assert.equal(rep.checklist.find((c) => c.id === 'no-repeats')?.passed, false);
  assert.ok(rep.score < 25, `Expected low score for repeated chars, got ${rep.score}`);
});

test('Scenario 5: scores a long unpredictable passphrase as Strong or Very Strong', () => {
  const pass = analyzePassword('velvet-cypress-lantern-94!');
  assert.ok(pass.score >= 75, `Expected high score for passphrase, got ${pass.score}`);
  assert.ok(pass.classification === 'Strong' || pass.classification === 'Very Strong');
  assert.equal(pass.checklist.find((c) => c.id === 'min-length')?.passed, true);
  assert.equal(pass.checklist.find((c) => c.id === 'not-common')?.passed, true);
});

test('Scenario 6: evaluates cryptographically generated 20-char password as Very Strong', () => {
  const generated = generateSecurePassword({
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    special: true,
  });
  const res = analyzePassword(generated);
  assert.ok(res.score >= 85, `Expected >= 85 for 20-char random password, got ${res.score}`);
  assert.equal(res.classification, 'Very Strong');
  assert.equal(res.passedCount, 9);
});
