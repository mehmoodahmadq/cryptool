import { createDecipheriv, scryptSync } from 'crypto';
import type { EncryptResult } from './encrypt.js';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const TAG_LENGTH = 16;

export function decrypt(result: EncryptResult, password: string): string {
  const salt = Buffer.from(result.salt, 'base64');
  const key = scryptSync(password, salt, KEY_LENGTH);
  const iv = Buffer.from(result.iv, 'base64');
  const tag = Buffer.from(result.tag, 'base64');
  const encrypted = Buffer.from(result.encrypted, 'base64');

  const decipher = createDecipheriv(ALGORITHM, key, iv, { authTagLength: TAG_LENGTH });
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString('utf8');
}

export function decryptFromString(token: string, password: string): string {
  const combined = Buffer.from(token, 'base64').toString('utf8');
  const result: EncryptResult = JSON.parse(combined);
  return decrypt(result, password);
}
