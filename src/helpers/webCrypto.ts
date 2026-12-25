import { utf8ToBytes } from './base64';

export const CRYPTO_VERSION = 1;
export const SALT_LENGTH = 16;
export const IV_LENGTH = 12;
export const GCM_TAG_LENGTH = 16;
export const PBKDF2_ITERATIONS = 100_000;

/**
 * Resolves the standard Web Crypto API from the current runtime
 * (Browsers, Node.js 18+, Deno, Bun, Cloudflare Workers, Vercel Edge).
 */
export function getWebCrypto(): Crypto {
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (!cryptoObj || !cryptoObj.subtle || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error(
      'Web Crypto API (globalThis.crypto.subtle) is not available in this runtime. ' +
        'Requires a modern browser, Node.js >= 18, Deno, Bun, or a Web Crypto polyfill.',
    );
  }
  return cryptoObj;
}

/**
 * Derives an AES-256-GCM key from a passphrase and random salt using PBKDF2-SHA256.
 */
export async function deriveAesGcmKey(
  cryptoObj: Crypto,
  secret: string,
  salt: Uint8Array,
  usages: KeyUsage[],
): Promise<CryptoKey> {
  const secretBytes = utf8ToBytes(secret);
  const keyMaterial = await cryptoObj.subtle.importKey('raw', secretBytes as BufferSource, 'PBKDF2', false, [
    'deriveKey',
  ]);

  return cryptoObj.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    usages,
  );
}
