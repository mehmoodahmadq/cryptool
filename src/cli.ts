#!/usr/bin/env node
import { encryptToString, decryptFromString, hash, hmac } from './index.js';

const [, , command, ...args] = process.argv;

function usage(): void {
  console.log(`
cryptool - Encryption, decryption, and hashing CLI

Usage:
  cryptool encrypt <text> <password>
  cryptool decrypt <token> <password>
  cryptool hash <text> [sha256|sha512]
  cryptool hmac <text> <secret> [sha256|sha512]
`);
}

function exit(msg: string): never {
  console.error(`Error: ${msg}`);
  process.exit(1);
}

switch (command) {
  case 'encrypt': {
    const [text, password] = args;
    if (!text || !password) exit('Usage: cryptool encrypt <text> <password>');
    console.log(encryptToString(text, password));
    break;
  }
  case 'decrypt': {
    const [token, password] = args;
    if (!token || !password) exit('Usage: cryptool decrypt <token> <password>');
    try {
      console.log(decryptFromString(token, password));
    } catch {
      exit('Decryption failed. Wrong password or corrupted token.');
    }
    break;
  }
  case 'hash': {
    const [text, algorithm] = args;
    if (!text) exit('Usage: cryptool hash <text> [sha256|sha512]');
    if (algorithm && algorithm !== 'sha256' && algorithm !== 'sha512') {
      exit('Algorithm must be sha256 or sha512');
    }
    console.log(hash(text, (algorithm as 'sha256' | 'sha512') ?? 'sha256'));
    break;
  }
  case 'hmac': {
    const [text, secret, algorithm] = args;
    if (!text || !secret) exit('Usage: cryptool hmac <text> <secret> [sha256|sha512]');
    if (algorithm && algorithm !== 'sha256' && algorithm !== 'sha512') {
      exit('Algorithm must be sha256 or sha512');
    }
    console.log(hmac(text, secret, (algorithm as 'sha256' | 'sha512') ?? 'sha256'));
    break;
  }
  default:
    usage();
    process.exit(0);
}
