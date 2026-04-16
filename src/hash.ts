import { createHash, createHmac } from 'crypto';

export type HashAlgorithm = 'sha256' | 'sha512';

export function hash(input: string, algorithm: HashAlgorithm = 'sha256'): string {
  return createHash(algorithm).update(input, 'utf8').digest('hex');
}

export function hmac(input: string, secret: string, algorithm: HashAlgorithm = 'sha256'): string {
  return createHmac(algorithm, secret).update(input, 'utf8').digest('hex');
}
