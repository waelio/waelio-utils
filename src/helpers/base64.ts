const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

const BASE64_LOOKUP = new Uint8Array(128).fill(255);
for (let i = 0; i < BASE64_CHARS.length; i++) {
  BASE64_LOOKUP[BASE64_CHARS.charCodeAt(i)] = i;
}

/**
 * Encodes a UTF-8 string into bytes without relying on Node Buffer or deprecated globals.
 */
export function utf8ToBytes(input: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') {
    const encoded = new TextEncoder().encode(input);
    const out = new Uint8Array(new ArrayBuffer(encoded.byteLength));
    out.set(encoded);
    return out;
  }

  const bytes: number[] = [];
  for (let i = 0; i < input.length; i++) {
    let code = input.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < input.length) {
      const next = input.charCodeAt(++i);
      code = 0x10000 + (((code & 0x3ff) << 10) | (next & 0x3ff));
      bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }

  const out = new Uint8Array(new ArrayBuffer(bytes.length));
  out.set(bytes);
  return out;
}

/**
 * Decodes UTF-8 bytes into a string without relying on Node Buffer.
 */
export function bytesToUtf8(bytes: Uint8Array): string {
  if (typeof TextDecoder !== 'undefined') {
    return new TextDecoder().decode(bytes);
  }

  let out = '';
  let i = 0;
  while (i < bytes.length) {
    const b0 = bytes[i++];
    if (b0 < 0x80) {
      out += String.fromCharCode(b0);
    } else if ((b0 & 0xe0) === 0xc0) {
      const b1 = bytes[i++];
      out += String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f));
    } else if ((b0 & 0xf0) === 0xe0) {
      const b1 = bytes[i++];
      const b2 = bytes[i++];
      out += String.fromCharCode(((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f));
    } else {
      const b1 = bytes[i++];
      const b2 = bytes[i++];
      const b3 = bytes[i++];
      const cp = (((b0 & 0x07) << 18) | ((b1 & 0x3f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f)) - 0x10000;
      out += String.fromCharCode(0xd800 | (cp >> 10), 0xdc00 | (cp & 0x3ff));
    }
  }
  return out;
}

/**
 * Encodes arbitrary bytes into a standard RFC 4648 Base64 string.
 * Pure JavaScript — works in Browsers, Node.js, Deno, Bun, Edge Workers, and React Native.
 */
export function bytesToBase64(bytes: Uint8Array): string {
  const len = bytes.length;
  let result = '';

  for (let i = 0; i < len; i += 3) {
    const b0 = bytes[i];
    const hasB1 = i + 1 < len;
    const hasB2 = i + 2 < len;
    const b1 = hasB1 ? bytes[i + 1] : 0;
    const b2 = hasB2 ? bytes[i + 2] : 0;

    const triplet = (b0 << 16) | (b1 << 8) | b2;

    result += BASE64_CHARS[(triplet >> 18) & 0x3f];
    result += BASE64_CHARS[(triplet >> 12) & 0x3f];
    result += hasB1 ? BASE64_CHARS[(triplet >> 6) & 0x3f] : '=';
    result += hasB2 ? BASE64_CHARS[triplet & 0x3f] : '=';
  }

  return result;
}

/**
 * Decodes a standard RFC 4648 Base64 string into bytes.
 * Throws if the input is not valid Base64.
 */
export function base64ToBytes(input: string): Uint8Array {
  const cleaned = input.replace(/\s+/g, '');
  if (cleaned.length === 0) {
    return new Uint8Array(new ArrayBuffer(0));
  }
  if (cleaned.length % 4 !== 0) {
    throw new Error('Invalid Base64 string length');
  }

  let padding = 0;
  if (cleaned.endsWith('==')) padding = 2;
  else if (cleaned.endsWith('=')) padding = 1;

  const byteLength = (cleaned.length / 4) * 3 - padding;
  const output = new Uint8Array(new ArrayBuffer(byteLength));
  let outIndex = 0;

  for (let i = 0; i < cleaned.length; i += 4) {
    const c0 = cleaned.charCodeAt(i);
    const c1 = cleaned.charCodeAt(i + 1);
    const c2 = cleaned.charCodeAt(i + 2);
    const c3 = cleaned.charCodeAt(i + 3);

    const v0 = c0 < 128 ? BASE64_LOOKUP[c0] : 255;
    const v1 = c1 < 128 ? BASE64_LOOKUP[c1] : 255;
    const isPad2 = c2 === 61; // '='
    const isPad3 = c3 === 61; // '='
    const v2 = isPad2 ? 0 : c2 < 128 ? BASE64_LOOKUP[c2] : 255;
    const v3 = isPad3 ? 0 : c3 < 128 ? BASE64_LOOKUP[c3] : 255;

    if (v0 === 255 || v1 === 255 || v2 === 255 || v3 === 255) {
      throw new Error('Invalid Base64 character');
    }
    if (isPad2 && !isPad3) {
      throw new Error('Invalid Base64 padding');
    }
    if ((isPad2 || isPad3) && i + 4 < cleaned.length) {
      throw new Error('Unexpected Base64 padding before end of string');
    }

    const triplet = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;

    if (outIndex < byteLength) output[outIndex++] = (triplet >> 16) & 0xff;
    if (!isPad2 && outIndex < byteLength) output[outIndex++] = (triplet >> 8) & 0xff;
    if (!isPad3 && outIndex < byteLength) output[outIndex++] = triplet & 0xff;
  }

  return output;
}
