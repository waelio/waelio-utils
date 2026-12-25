import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: {
      index: 'src/waelioUtils.ts',
      crypto: 'src/crypto.ts',
      browser: 'src/browser.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: false,
    target: 'es2020',
    platform: 'neutral',
    treeshake: true,
    splitting: false,
    outExtension({ format }) {
      return {
        js: format === 'esm' ? '.mjs' : '.cjs',
      };
    },
  },
  {
    entry: {
      'waelio-utils': 'src/waelioUtils.ts',
    },
    format: ['iife'],
    globalName: 'WaelioUtils',
    minify: true,
    sourcemap: true,
    clean: false,
    target: 'es2020',
    platform: 'browser',
    treeshake: true,
    outExtension() {
      return { js: '.global.js' };
    },
  },
]);
