import { encrypt, encryptToString } from '../src/encrypt';
import { decrypt, decryptFromString } from '../src/decrypt';

describe('encrypt / decrypt', () => {
  const password = 'test-password-123';
  const plaintext = 'hello world';

  it('decrypts back to original plaintext', () => {
    const result = encrypt(plaintext, password);
    expect(decrypt(result, password)).toBe(plaintext);
  });

  it('produces different ciphertext on each call (random IV + salt)', () => {
    const a = encrypt(plaintext, password);
    const b = encrypt(plaintext, password);
    expect(a.encrypted).not.toBe(b.encrypted);
    expect(a.iv).not.toBe(b.iv);
    expect(a.salt).not.toBe(b.salt);
  });

  it('encrypt result has expected fields', () => {
    const result = encrypt(plaintext, password);
    expect(result).toHaveProperty('encrypted');
    expect(result).toHaveProperty('iv');
    expect(result).toHaveProperty('tag');
    expect(result).toHaveProperty('salt');
  });

  it('throws on wrong password', () => {
    const result = encrypt(plaintext, password);
    expect(() => decrypt(result, 'wrong-password')).toThrow();
  });

  it('throws on tampered ciphertext', () => {
    const result = encrypt(plaintext, password);
    result.encrypted = Buffer.from('tampered').toString('base64');
    expect(() => decrypt(result, password)).toThrow();
  });

  it('encryptToString / decryptFromString round-trips', () => {
    const token = encryptToString(plaintext, password);
    expect(typeof token).toBe('string');
    expect(decryptFromString(token, password)).toBe(plaintext);
  });

  it('handles empty string', () => {
    const token = encryptToString('', password);
    expect(decryptFromString(token, password)).toBe('');
  });

  it('handles unicode input', () => {
    const input = '日本語テスト 🔐';
    const token = encryptToString(input, password);
    expect(decryptFromString(token, password)).toBe(input);
  });

  it('handles long input', () => {
    const input = 'a'.repeat(100_000);
    const token = encryptToString(input, password);
    expect(decryptFromString(token, password)).toBe(input);
  });
});
