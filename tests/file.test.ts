import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { encryptFile, decryptFile } from '../src/file';

function makeTmp(): string {
  return mkdtempSync(join(tmpdir(), 'cryptool-'));
}

describe('encryptFile / decryptFile', () => {
  const password = 'test-password-123';

  it('decrypts back to original content', () => {
    const dir = makeTmp();
    const inputPath = join(dir, 'input.txt');
    const encPath = join(dir, 'input.enc');
    const decPath = join(dir, 'output.txt');

    writeFileSync(inputPath, 'hello file world');
    encryptFile(inputPath, encPath, password);
    decryptFile(encPath, decPath, password);

    expect(readFileSync(decPath, 'utf8')).toBe('hello file world');
    rmSync(dir, { recursive: true });
  });

  it('produces different ciphertext on each call (random IV + salt)', () => {
    const dir = makeTmp();
    const inputPath = join(dir, 'input.txt');
    writeFileSync(inputPath, 'same content');

    encryptFile(inputPath, join(dir, 'a.enc'), password);
    encryptFile(inputPath, join(dir, 'b.enc'), password);

    const a = readFileSync(join(dir, 'a.enc'));
    const b = readFileSync(join(dir, 'b.enc'));
    expect(a.equals(b)).toBe(false);
    rmSync(dir, { recursive: true });
  });

  it('throws on wrong password', () => {
    const dir = makeTmp();
    const inputPath = join(dir, 'input.txt');
    writeFileSync(inputPath, 'secret');
    encryptFile(inputPath, join(dir, 'out.enc'), password);

    expect(() => decryptFile(join(dir, 'out.enc'), join(dir, 'out.txt'), 'wrong-password')).toThrow();
    rmSync(dir, { recursive: true });
  });

  it('throws on tampered file', () => {
    const dir = makeTmp();
    const inputPath = join(dir, 'input.txt');
    const encPath = join(dir, 'out.enc');
    writeFileSync(inputPath, 'secret data');
    encryptFile(inputPath, encPath, password);

    const data = readFileSync(encPath);
    data[50] ^= 0xff;
    writeFileSync(encPath, data);

    expect(() => decryptFile(encPath, join(dir, 'out.txt'), password)).toThrow();
    rmSync(dir, { recursive: true });
  });

  it('throws on file too short to be valid', () => {
    const dir = makeTmp();
    const badPath = join(dir, 'bad.enc');
    writeFileSync(badPath, Buffer.from([1, 2, 3]));

    expect(() => decryptFile(badPath, join(dir, 'out.txt'), password)).toThrow('too short');
    rmSync(dir, { recursive: true });
  });

  it('handles empty file', () => {
    const dir = makeTmp();
    const inputPath = join(dir, 'empty.txt');
    const encPath = join(dir, 'empty.enc');
    const decPath = join(dir, 'empty_out.txt');

    writeFileSync(inputPath, '');
    encryptFile(inputPath, encPath, password);
    decryptFile(encPath, decPath, password);

    expect(readFileSync(decPath)).toHaveLength(0);
    rmSync(dir, { recursive: true });
  });

  it('handles binary file content', () => {
    const dir = makeTmp();
    const inputPath = join(dir, 'binary.bin');
    const encPath = join(dir, 'binary.enc');
    const decPath = join(dir, 'binary_out.bin');

    const original = Buffer.from([0x00, 0xff, 0xfe, 0x0a, 0x1b, 0x80, 0x7f]);
    writeFileSync(inputPath, original);
    encryptFile(inputPath, encPath, password);
    decryptFile(encPath, decPath, password);

    expect(readFileSync(decPath)).toEqual(original);
    rmSync(dir, { recursive: true });
  });

  it('handles large file', () => {
    const dir = makeTmp();
    const inputPath = join(dir, 'large.txt');
    const encPath = join(dir, 'large.enc');
    const decPath = join(dir, 'large_out.txt');

    const original = Buffer.alloc(1024 * 1024, 'a');
    writeFileSync(inputPath, original);
    encryptFile(inputPath, encPath, password);
    decryptFile(encPath, decPath, password);

    expect(readFileSync(decPath)).toEqual(original);
    rmSync(dir, { recursive: true });
  });
});
