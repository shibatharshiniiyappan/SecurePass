export interface GeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  special: boolean;
}

const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
const NUMBER_CHARS = '0123456789';
const SPECIAL_CHARS = '!@#$%^&*()-_=+[]{};:,.?/';

/**
 * Returns a cryptographically secure random integer in [0, maxExclusive)
 * using rejection sampling on Web Crypto API to eliminate modulo bias.
 */
function getSecureRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 0 || !Number.isInteger(maxExclusive)) {
    throw new Error('maxExclusive must be a positive integer.');
  }

  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Cryptographically secure Web Crypto API is unavailable.');
  }

  const range = 0x100000000; // 2^32
  const limit = Math.floor(range / maxExclusive) * maxExclusive;
  const buffer = new Uint32Array(1);

  while (true) {
    cryptoObj.getRandomValues(buffer);
    const val = buffer[0];
    if (val < limit) {
      return val % maxExclusive;
    }
  }
}

/**
 * Generates a cryptographically secure random password using Web Crypto API.
 * Never uses Math.random() and never persists generated passwords.
 */
export function generateSecurePassword(options: GeneratorOptions): string {
  const length = Math.min(64, Math.max(8, Math.floor(options.length)));

  const activePools: string[] = [];
  if (options.uppercase) activePools.push(UPPERCASE_CHARS);
  if (options.lowercase) activePools.push(LOWERCASE_CHARS);
  if (options.numbers) activePools.push(NUMBER_CHARS);
  if (options.special) activePools.push(SPECIAL_CHARS);

  if (activePools.length === 0) {
    throw new Error('Select at least one character category to generate a password.');
  }

  const combinedPool = activePools.join('');
  const chars: string[] = [];

  // Guarantee at least one character from each enabled character class
  for (const pool of activePools) {
    if (chars.length < length) {
      chars.push(pool[getSecureRandomInt(pool.length)]);
    }
  }

  // Fill remaining characters uniformly from the combined character pool
  while (chars.length < length) {
    chars.push(combinedPool[getSecureRandomInt(combinedPool.length)]);
  }

  // Cryptographically secure Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return chars.join('');
}

/**
 * Computes an uppercase 40-character SHA-1 hex digest locally via Web Crypto SubtleCrypto.
 */
export async function sha1HexUpper(input: string): Promise<string> {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.subtle) {
    throw new Error('Web Crypto SubtleCrypto is unavailable in this browser context.');
  }

  const encoded = new TextEncoder().encode(input);
  const digestBuffer = await cryptoObj.subtle.digest('SHA-1', encoded);
  const bytes = new Uint8Array(digestBuffer);

  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

export interface BreachMatchResult {
  exposed: boolean;
  count: number;
}

/**
 * Locally compares the 35-character SHA-1 suffix against HIBP k-anonymity range lines.
 * Expects newline-delimited "SUFFIX:COUNT" entries.
 */
export function parseHibpRangeResponse(
  rangeText: string,
  targetSuffixUpper: string
): BreachMatchResult {
  const normalizedTarget = targetSuffixUpper.trim().toUpperCase();
  if (!normalizedTarget) {
    return { exposed: false, count: 0 };
  }

  const lines = rangeText.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;

    const suffix = trimmed.slice(0, colonIdx).trim().toUpperCase();
    const countRaw = trimmed.slice(colonIdx + 1).trim();

    if (suffix === normalizedTarget) {
      const count = Number.parseInt(countRaw, 10);
      return {
        exposed: Number.isFinite(count) ? count > 0 : true,
        count: Number.isFinite(count) && count >= 0 ? count : 1,
      };
    }
  }

  return { exposed: false, count: 0 };
}
