import { bytesToBase64, utf8ToBytes } from '../helpers/base64';

/**
 * Converts a UTF-8 string to a Base64-encoded string.
 * Pure JavaScript implementation — works in Browsers, Node.js, Deno, Bun, Edge Workers, and React Native.
 *
 * @param payload Input string to encode.
 * @returns Base64-encoded string.
 */
export default function toBase64(payload: string): string {
  return bytesToBase64(utf8ToBytes(String(payload)));
}

export { toBase64 };
