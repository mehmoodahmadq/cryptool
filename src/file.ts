import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';
import { readFileSync, writeFileSync } from 'fs';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const SALT_LENGTH = 16;
const KEY_LENGTH = 32;
const TAG_LENGTH = 16;
const HEADER_LENGTH = SALT_LENGTH + IV_LENGTH + TAG_LENGTH; // 44 bytes

// Binary file format: salt (16) | iv (12) | tag (16) | ciphertext

export function encryptFile(inputPath: string, outputPath: string, password: string): void {
  const input = readFileSync(inputPath);
  const salt = randomBytes(SALT_LENGTH);
  const key = scryptSync(password, salt, KEY_LENGTH);
  const iv = randomBytes(IV_LENGTH);

  const cipher = createCipheriv(ALGORITHM, key, iv, { authTagLength: TAG_LENGTH });
  const encrypted = Buffer.concat([cipher.update(input), cipher.final()]);
  const tag = cipher.getAuthTag();

  writeFileSync(outputPath, Buffer.concat([salt, iv, tag, encrypted]));
}

export function decryptFile(inputPath: string, outputPath: string, password: string): void {
  const fileData = readFileSync(inputPath);

  if (fileData.length < HEADER_LENGTH) {
    throw new Error('Invalid encrypted file: too short');
  }

  const salt = fileData.subarray(0, SALT_LENGTH);
  const iv = fileData.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const tag = fileData.subarray(SALT_LENGTH + IV_LENGTH, HEADER_LENGTH);
  const encrypted = fileData.subarray(HEADER_LENGTH);

  const key = scryptSync(password, salt, KEY_LENGTH);
  const decipher = createDecipheriv(ALGORITHM, key, iv, { authTagLength: TAG_LENGTH });
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  writeFileSync(outputPath, decrypted);
}
