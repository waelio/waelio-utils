import { encrypt, decrypt, _encrypt, _decrypt } from '../src/crypto';

describe('Encryption and Decryption Utilities (Web Crypto AES-256-GCM)', () => {
  const secret = 'my-super-secret-passphrase';

  it('should expose both standard and underscore-prefixed exports from crypto subpath', () => {
    expect(_encrypt).toBe(encrypt);
    expect(_decrypt).toBe(decrypt);
  });

  it('should correctly encrypt and decrypt a simple string', async () => {
    const payload = 'Hello, Waelio!';
    const encrypted = await encrypt(payload);
    expect(typeof encrypted).toBe('string');
    const decrypted = await decrypt(encrypted as string);
    expect(decrypted).toBe(payload);
  });

  it('should correctly encrypt and decrypt Unicode / emoji strings', async () => {
    const payload = 'مرحبا بالعالم 🌍 日本語';
    const encrypted = await encrypt(payload, secret);
    const decrypted = await decrypt(encrypted as string, secret);
    expect(decrypted).toBe(payload);
  });

  it('should generate unique ciphertexts for identical payloads (random salt & IV)', async () => {
    const payload = 'deterministic-check';
    const first = await encrypt(payload, secret);
    const second = await encrypt(payload, secret);

    expect(first).not.toBe(second);
    expect(await decrypt(first as string, secret)).toBe(payload);
    expect(await decrypt(second as string, secret)).toBe(payload);
  });

  it('should correctly encrypt and decrypt a number', async () => {
    const payload = 12345.6789;
    const encrypted = await encrypt(payload);
    const decrypted = await decrypt(encrypted as string);
    expect(decrypted).toBe(String(payload));
  });

  it('should correctly encrypt and decrypt an object', async () => {
    const payload = {
      id: 'user-123',
      name: 'Waelio',
      roles: ['admin', 'developer'],
      active: true,
    };
    const encrypted = await encrypt(payload);
    const decrypted = await decrypt(encrypted as string);
    expect(decrypted).toEqual(payload);
  });

  it('should correctly encrypt and decrypt an array', async () => {
    const payload = [1, 'test', { nested: true }, null];
    const encrypted = await encrypt(payload);
    const decrypted = await decrypt(encrypted as string);
    expect(decrypted).toEqual(payload);
  });

  it('should work with a custom secret', async () => {
    const payload = 'This is a top secret message.';
    const encrypted = await encrypt(payload, secret);
    const decrypted = await decrypt(encrypted as string, secret);
    expect(decrypted).toBe(payload);
  });

  it('should fail decryption with the wrong secret and return the original ciphertext', async () => {
    const payload = 'You cannot read this.';
    const encrypted = await encrypt(payload, secret);
    const decrypted = await decrypt(encrypted as string, 'wrong-secret');

    expect(decrypted).not.toBe(payload);
    expect(decrypted).toBe(encrypted);
  });

  it('should reject tampered ciphertext via AES-GCM authentication tag', async () => {
    const payload = 'Tamper-evident payload';
    const encrypted = (await encrypt(payload, secret)) as string;
    const lastChar = encrypted[encrypted.length - 1];
    const tampered = encrypted.slice(0, -1) + (lastChar === 'A' ? 'B' : 'A');

    const decrypted = await decrypt(tampered, secret);
    expect(decrypted).toBe(tampered);
  });

  it('should handle an empty string payload', async () => {
    const payload = '';
    const encrypted = await encrypt(payload);
    const decrypted = await decrypt(encrypted as string);
    expect(decrypted).toBe(payload);
  });

  it('should return null for null or undefined payloads on encrypt', async () => {
    expect(await encrypt(null)).toBeNull();
    expect(await encrypt(undefined)).toBeNull();
  });

  it('should return the original input if decryption input is invalid', async () => {
    expect(await decrypt(null as any)).toBeNull();
    expect(await decrypt(undefined as any)).toBeUndefined();
    expect(await decrypt('not-an-encrypted-string')).toBe('not-an-encrypted-string');
  });
});
