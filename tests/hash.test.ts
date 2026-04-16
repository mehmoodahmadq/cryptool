import { hash, hmac } from '../src/hash';

describe('hash', () => {
  it('produces correct sha256 digest', () => {
    expect(hash('hello world', 'sha256')).toBe(
      'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9'
    );
  });

  it('produces correct sha512 digest', () => {
    expect(hash('hello world', 'sha512')).toBe(
      '309ecc489c12d6eb4cc40f50c902f2b4d0ed77ee511a7c7a9bcd3ca86d4cd86f' +
      '989dd35bc5ff499670da34255b45b0cfd830e81f605dcf7dc5542e93ae9cd76f'
    );
  });

  it('defaults to sha256', () => {
    expect(hash('hello world')).toBe(hash('hello world', 'sha256'));
  });

  it('same input always produces same digest', () => {
    expect(hash('abc', 'sha256')).toBe(hash('abc', 'sha256'));
  });

  it('different inputs produce different digests', () => {
    expect(hash('foo', 'sha256')).not.toBe(hash('bar', 'sha256'));
  });

  it('handles empty string', () => {
    expect(hash('', 'sha256')).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    );
  });
});

describe('hmac', () => {
  it('produces a hex string', () => {
    const result = hmac('hello world', 'secret');
    expect(result).toMatch(/^[0-9a-f]+$/);
  });

  it('same input + secret always produces same digest', () => {
    expect(hmac('hello', 'secret')).toBe(hmac('hello', 'secret'));
  });

  it('different secrets produce different digests', () => {
    expect(hmac('hello', 'secret1')).not.toBe(hmac('hello', 'secret2'));
  });

  it('different inputs produce different digests', () => {
    expect(hmac('hello', 'secret')).not.toBe(hmac('world', 'secret'));
  });

  it('defaults to sha256', () => {
    expect(hmac('hello', 'secret')).toBe(hmac('hello', 'secret', 'sha256'));
  });

  it('sha512 produces longer digest than sha256', () => {
    expect(hmac('hello', 'secret', 'sha512').length).toBeGreaterThan(
      hmac('hello', 'secret', 'sha256').length
    );
  });
});
