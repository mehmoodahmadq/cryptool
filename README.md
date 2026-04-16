# cryptool

A CLI and library for encryption, decryption, and hashing using Node.js built-in `crypto`. Supports AES-256-GCM encryption and SHA-256/512 hashing with **zero native dependencies**.

## Features

- AES-256-GCM authenticated encryption/decryption
- scrypt key derivation from passwords (random salt per encryption)
- SHA-256 / SHA-512 hashing
- HMAC-SHA-256 / HMAC-SHA-512
- Works as a **CLI tool** or importable **Node.js library**

## Requirements

- Node.js >= 18

## Installation

```bash
npm install -g cryptool
```

## CLI Usage

### Encrypt

```bash
cryptool encrypt "hello world" "mypassword"
# eyJlbmNyeXB0ZWQiOiJ...
```

### Decrypt

```bash
cryptool decrypt "<token>" "mypassword"
# hello world
```

### Hash

```bash
cryptool hash "hello world"               # sha256 (default)
cryptool hash "hello world" sha512
```

### HMAC

```bash
cryptool hmac "hello world" "mysecret"
cryptool hmac "hello world" "mysecret" sha512
```

## Library Usage

```ts
import { encryptToString, decryptFromString, hash, hmac } from 'cryptool';

// Encrypt / Decrypt
const token = encryptToString('hello world', 'mypassword');
const plaintext = decryptFromString(token, 'mypassword');

// Hash
const digest = hash('hello world', 'sha256');

// HMAC
const mac = hmac('hello world', 'mysecret', 'sha512');
```

### Low-level API

```ts
import { encrypt, decrypt } from 'cryptool';

const result = encrypt('hello world', 'mypassword');
// { encrypted, iv, tag, salt } — all base64 strings

const plaintext = decrypt(result, 'mypassword');
```

## Security Notes

- Each encryption generates a **random 16-byte salt** and **random 12-byte IV** — the same plaintext encrypted twice will produce different tokens.
- AES-256-GCM provides authenticated encryption — decryption will throw if the token or password is tampered with.
- Key derivation uses **scrypt** (N=16384, r=8, p=1) which is memory-hard and resistant to brute-force.

## License

MIT
