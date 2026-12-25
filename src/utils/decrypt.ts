import { base64ToBytes, bytesToUtf8 } from '../helpers/base64';
import {
  CRYPTO_VERSION,
  GCM_TAG_LENGTH,
  IV_LENGTH,
  SALT_LENGTH,
  deriveAesGcmKey,
  getWebCrypto,
} from '../helpers/webCrypto';
import { isValid } from './is_valid';

const MIN_ENVELOPE_BYTES = 1 + SALT_LENGTH + IV_LENGTH + GCM_TAG_LENGTH;

/**
 * Decrypts a Base64-encoded AES-256-GCM payload produced by `encrypt()`.
 *
 * @param ciphertext The encrypted Base64 string to decrypt.
 * @param secret The secret passphrase used during encryption (defaults to `'secret'`).
 * @returns The decrypted value (parsed JSON if object/array, otherwise string), or the original `ciphertext` if decryption fails.
 */
export const decrypt = async <T = unknown>(ciphertext: string, secret = 'secret'): Promise<T | string> => {
  if (!isValid(ciphertext) || typeof ciphertext !== 'string') return ciphertext;

  let originalText: string;
  try {
    const bytes = base64ToBytes(ciphertext);
    if (bytes.byteLength < MIN_ENVELOPE_BYTES || bytes[0] !== CRYPTO_VERSION) {
      return ciphertext;
    }

    const saltOffset = 1;
    const ivOffset = saltOffset + SALT_LENGTH;
    const dataOffset = ivOffset + IV_LENGTH;

    const salt = new Uint8Array(new ArrayBuffer(SALT_LENGTH));
    salt.set(bytes.subarray(saltOffset, ivOffset));

    const iv = new Uint8Array(new ArrayBuffer(IV_LENGTH));
    iv.set(bytes.subarray(ivOffset, dataOffset));

    const encryptedData = new Uint8Array(new ArrayBuffer(bytes.byteLength - dataOffset));
    encryptedData.set(bytes.subarray(dataOffset));

    const cryptoObj = getWebCrypto();
    const key = await deriveAesGcmKey(cryptoObj, secret, salt, ['decrypt']);

    const decryptedBuffer = await cryptoObj.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      encryptedData as BufferSource,
    );
    originalText = bytesToUtf8(new Uint8Array(decryptedBuffer));
  } catch {
    return ciphertext;
  }

  try {
    const trimmed = originalText.trim();
    const looksLikeJSON =
      (trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'));
    return looksLikeJSON ? (JSON.parse(originalText) as T) : originalText;
  } catch {
    return originalText;
  }
};

export default decrypt;
