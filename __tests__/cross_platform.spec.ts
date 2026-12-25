import { base64ToBytes, bytesToBase64, bytesToUtf8, utf8ToBytes } from '../src/helpers/base64';
import { notifyMe, _notifyMe } from '../src/browser';
import { toBase64 } from '../src/utils/to_base_64';
import * as mainEntry from '../src/waelioUtils';
import * as rootEntry from '../index';

describe('Cross-platform compatibility', () => {
  describe('toBase64 & pure-JS Base64/UTF-8 helpers', () => {
    it('encodes ASCII strings identically to standard Base64', () => {
      expect(toBase64('north-west_meta')).toBe('bm9ydGgtd2VzdF9tZXRh');
      expect(toBase64('')).toBe('');
      expect(toBase64('a')).toBe('YQ==');
      expect(toBase64('ab')).toBe('YWI=');
      expect(toBase64('abc')).toBe('YWJj');
    });

    it('encodes and decodes Unicode, Arabic, CJK, and emoji without btoa/Buffer', () => {
      const sample = 'Hello 🌍 مرحبا 日本語 café';
      const expected = Buffer.from(sample, 'utf8').toString('base64');
      const encoded = toBase64(sample);

      expect(encoded).toBe(expected);
      expect(bytesToUtf8(base64ToBytes(encoded))).toBe(sample);
    });

    it('falls back cleanly when TextEncoder and TextDecoder are absent', () => {
      const originalEncoder = globalThis.TextEncoder;
      const originalDecoder = globalThis.TextDecoder;
      try {
        // @ts-expect-error simulating minimal runtime without TextEncoder/TextDecoder
        globalThis.TextEncoder = undefined;
        // @ts-expect-error simulating minimal runtime without TextEncoder/TextDecoder
        globalThis.TextDecoder = undefined;

        const sample = 'Minimal runtime 🚀 أهلاً 世界';
        const bytes = utf8ToBytes(sample);
        const b64 = bytesToBase64(bytes);
        expect(b64).toBe(Buffer.from(sample, 'utf8').toString('base64'));
        expect(bytesToUtf8(base64ToBytes(b64))).toBe(sample);
      } finally {
        globalThis.TextEncoder = originalEncoder;
        globalThis.TextDecoder = originalDecoder;
      }
    });

    it('throws on malformed Base64 input', () => {
      expect(() => base64ToBytes('not!valid!b64!')).toThrow();
      expect(() => base64ToBytes('abc')).toThrow();
    });
  });

  describe('notifyMe in non-browser runtimes', () => {
    it('exports notifyMe and _notifyMe from browser subpath', () => {
      expect(_notifyMe).toBe(notifyMe);
    });

    it('safely returns null without throwing in Node/SSR environments', () => {
      expect(typeof window).toBe('undefined');
      expect(() => notifyMe('Hello from Node')).not.toThrow();
      expect(notifyMe('Hello from Node')).toBeNull();
    });
  });

  describe('Unified entry points', () => {
    it('exposes both unprefixed and underscore-prefixed utilities from main and root entries', () => {
      expect(mainEntry._camelToSnake).toBe(mainEntry.camelToSnake);
      expect(mainEntry._chunk).toBe(mainEntry.chunk);
      expect(mainEntry._deepClone).toBe(mainEntry.deepClone);
      expect(mainEntry._reactive).toBe(mainEntry.reactive);
      expect(mainEntry._fibonacci).toBe(mainEntry.fibonacci);
      expect(mainEntry._encrypt).toBe(mainEntry.encrypt);
      expect(mainEntry._decrypt).toBe(mainEntry.decrypt);
      expect(mainEntry._notifyMe).toBe(mainEntry.notifyMe);

      expect(rootEntry.WaelioUtils).toBe(mainEntry.WaelioUtils);
      expect(rootEntry._deepClone).toBe(mainEntry.deepClone);
    });
  });
});
