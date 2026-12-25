import { bytesToBase64, utf8ToBytes } from '../helpers/base64';
import { CRYPTO_VERSION, IV_LENGTH, SALT_LENGTH, deriveAesGcmKey, getWebCrypto } from '../helpers/webCrypto';
import isObject from './is_object';

/**
 * Encrypts a payload using the standard Web Crypto API (AES-256-GCM + PBKDF2-SHA256)
 * with a fresh random 16-byte salt and 12-byte IV on every call.
 *
 * Output format (Base64-encoded): `[version(1) | salt(16) | iv(12) | ciphertext + authTag]`
 *
 * @param payload Value to encrypt (string, number, object, array, etc.).
 * @param secret Passphrase used to derive the encryption key (defaults to `'secret'`).
 * @returns Base64-encoded ciphertext, or `null` when payload is `null`/`undefined`.
 */
export const encrypt = async (payload: unknown, secret = 'secret'): Promise<string | null> => {
  if (payload === null || typeof payload === 'undefined') return null;

  const cryptoObj = getWebCrypto();
  const salt = new Uint8Array(new ArrayBuffer(SALT_LENGTH));
  const iv = new Uint8Array(new ArrayBuffer(IV_LENGTH));
  cryptoObj.getRandomValues(salt);
  cryptoObj.getRandomValues(iv);

  const key = await deriveAesGcmKey(cryptoObj, secret, salt, ['encrypt']);

  const message =
    Array.isArray(payload) || isObject(payload)
      ? JSON.stringify(payload)
      : typeof payload === 'string'
      ? payload
      : String(payload);

  const plaintextBytes = utf8ToBytes(message);
  const encryptedBuffer = await cryptoObj.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    plaintextBytes as BufferSource,
  );
  const encryptedBytes = new Uint8Array(encryptedBuffer);

  const combined = new Uint8Array(new ArrayBuffer(1 + SALT_LENGTH + IV_LENGTH + encryptedBytes.byteLength));
  combined[0] = CRYPTO_VERSION;
  combined.set(salt, 1);
  combined.set(iv, 1 + SALT_LENGTH);
  combined.set(encryptedBytes, 1 + SALT_LENGTH + IV_LENGTH);

  return bytesToBase64(combined);
};

export default encrypt;
