import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateSecurePassword,
  sha1HexUpper,
  parseHibpRangeResponse,
} from './cryptoUtils';

test('generateSecurePassword honors requested length and enabled character sets', () => {
  const pwd = generateSecurePassword({
    length: 24,
    uppercase: true,
    lowercase: true,
    numbers: true,
    special: true,
  });
  assert.equal(pwd.length, 24);
  assert.match(pwd, /[A-Z]/);
  assert.match(pwd, /[a-z]/);
  assert.match(pwd, /[0-9]/);
  assert.match(pwd, /[^A-Za-z0-9]/);
});

test('generateSecurePassword respects disabled character sets', () => {
  const pwd = generateSecurePassword({
    length: 16,
    uppercase: false,
    lowercase: true,
    numbers: true,
    special: false,
  });
  assert.equal(pwd.length, 16);
  assert.doesNotMatch(pwd, /[A-Z]/);
  assert.doesNotMatch(pwd, /[^a-z0-9]/);
});

test('generateSecurePassword throws if no character set is enabled', () => {
  assert.throws(() =>
    generateSecurePassword({
      length: 16,
      uppercase: false,
      lowercase: false,
      numbers: false,
      special: false,
    })
  );
});

test('sha1HexUpper produces accurate uppercase SHA-1 for known test value password123', async () => {
  const hash = await sha1HexUpper('password123');
  assert.equal(hash, 'CBFDAC6008F9CAB4083784CBD1874F76618D2A97');
  assert.equal(hash.slice(0, 5), 'CBFDA');
  assert.equal(hash.slice(5), 'C6008F9CAB4083784CBD1874F76618D2A97');
});

test('Scenario 7 & 8: parseHibpRangeResponse matches exposed suffix and ignores padding/missing suffix', () => {
  const sampleRange = [
    'C5F000111222333444555666777888999AA:4',
    'C6008F9CAB4083784CBD1874F76618D2A97:126927',
    'FFFFFFFFFF0000000000111111111122222:0',
  ].join('\r\n');

  const exposed = parseHibpRangeResponse(sampleRange, 'C6008F9CAB4083784CBD1874F76618D2A97');
  assert.equal(exposed.exposed, true);
  assert.equal(exposed.count, 126927);

  const notFound = parseHibpRangeResponse(sampleRange, 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  assert.equal(notFound.exposed, false);
  assert.equal(notFound.count, 0);

  const zeroPadded = parseHibpRangeResponse(sampleRange, 'FFFFFFFFFF0000000000111111111122222');
  assert.equal(zeroPadded.exposed, false);
  assert.equal(zeroPadded.count, 0);
});
