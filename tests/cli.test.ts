import { execSync } from 'child_process';
import path from 'path';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';

const CLI = path.resolve(__dirname, '../dist/cli.js');

function run(args: string): { stdout: string; stderr: string; code: number } {
  try {
    const stdout = execSync(`node ${CLI} ${args}`, { encoding: 'utf8' });
    return { stdout: stdout.trim(), stderr: '', code: 0 };
  } catch (err: any) {
    return {
      stdout: err.stdout?.trim() ?? '',
      stderr: err.stderr?.trim() ?? '',
      code: err.status ?? 1,
    };
  }
}

describe('CLI - encrypt / decrypt', () => {
  it('encrypts and decrypts back to original', () => {
    const { stdout: token } = run('encrypt "hello world" "mypassword"');
    const { stdout: result } = run(`decrypt "${token}" "mypassword"`);
    expect(result).toBe('hello world');
  });

  it('exits with error on wrong password', () => {
    const { stdout: token } = run('encrypt "secret" "correct"');
    const { code } = run(`decrypt "${token}" "wrong"`);
    expect(code).not.toBe(0);
  });

  it('exits with error when encrypt args are missing', () => {
    const { code } = run('encrypt "onlytext"');
    expect(code).not.toBe(0);
  });

  it('exits with error when decrypt args are missing', () => {
    const { code } = run('decrypt "onlytoken"');
    expect(code).not.toBe(0);
  });
});

describe('CLI - hash', () => {
  it('hashes with sha256 by default', () => {
    const { stdout } = run('hash "hello world"');
    expect(stdout).toBe('b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9');
  });

  it('hashes with sha256 explicitly', () => {
    const { stdout } = run('hash "hello world" sha256');
    expect(stdout).toBe('b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9');
  });

  it('hashes with sha512', () => {
    const { stdout } = run('hash "hello world" sha512');
    expect(stdout.length).toBe(128);
  });

  it('exits with error on invalid algorithm', () => {
    const { code } = run('hash "hello" md5');
    expect(code).not.toBe(0);
  });
});

describe('CLI - hmac', () => {
  it('produces a hex digest', () => {
    const { stdout } = run('hmac "hello world" "mysecret"');
    expect(stdout).toMatch(/^[0-9a-f]+$/);
  });

  it('same input + secret is deterministic', () => {
    const { stdout: a } = run('hmac "hello" "secret"');
    const { stdout: b } = run('hmac "hello" "secret"');
    expect(a).toBe(b);
  });

  it('exits with error when args are missing', () => {
    const { code } = run('hmac "onlytext"');
    expect(code).not.toBe(0);
  });
});

describe('CLI - encrypt-file / decrypt-file', () => {
  function tmpDir(): string {
    return mkdtempSync(path.join(tmpdir(), 'cryptool-cli-'));
  }

  it('encrypts and decrypts a file back to original', () => {
    const dir = tmpDir();
    const inputPath = path.join(dir, 'input.txt');
    const encPath = path.join(dir, 'input.enc');
    const decPath = path.join(dir, 'output.txt');

    writeFileSync(inputPath, 'cli file test');
    run(`encrypt-file "${inputPath}" "${encPath}" "mypassword"`);
    run(`decrypt-file "${encPath}" "${decPath}" "mypassword"`);

    expect(readFileSync(decPath, 'utf8')).toBe('cli file test');
    rmSync(dir, { recursive: true });
  });

  it('exits with error on wrong password', () => {
    const dir = tmpDir();
    const inputPath = path.join(dir, 'input.txt');
    const encPath = path.join(dir, 'input.enc');

    writeFileSync(inputPath, 'secret');
    run(`encrypt-file "${inputPath}" "${encPath}" "correct"`);
    const { code } = run(`decrypt-file "${encPath}" "${path.join(dir, 'out.txt')}" "wrong"`);

    expect(code).not.toBe(0);
    rmSync(dir, { recursive: true });
  });

  it('exits with error when encrypt-file args are missing', () => {
    const { code } = run('encrypt-file "only-one"');
    expect(code).not.toBe(0);
  });

  it('exits with error when decrypt-file args are missing', () => {
    const { code } = run('decrypt-file "only-one"');
    expect(code).not.toBe(0);
  });

  it('exits with error on non-existent input file', () => {
    const { code } = run('encrypt-file "/nonexistent/file.txt" "/tmp/out.enc" "pass"');
    expect(code).not.toBe(0);
  });
});

describe('CLI - no command', () => {
  it('prints usage and exits 0', () => {
    const { stdout, code } = run('');
    expect(code).toBe(0);
    expect(stdout).toContain('cryptool');
  });

  it('usage includes encrypt-file and decrypt-file', () => {
    const { stdout } = run('');
    expect(stdout).toContain('encrypt-file');
    expect(stdout).toContain('decrypt-file');
  });
});
