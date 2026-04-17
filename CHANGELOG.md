# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- RSA key pair generation (`cryptool keygen`)
- Digital signing and verification (`cryptool sign`, `cryptool verify`)
- `--file` flag on `hash` and `hmac` commands

## [0.1.0] - 2026-04-18

### Added
- Initial release.
- Text encryption / decryption with AES-256-GCM:
  - `encrypt(plaintext, password)` / `decrypt(result, password)` returning structured `EncryptResult`.
  - `encryptToString(plaintext, password)` / `decryptFromString(token, password)` for base64-JSON tokens.
- File encryption / decryption (`encryptFile`, `decryptFile`) with a binary format:
  `salt(16) | iv(12) | authTag(16) | ciphertext`.
- Hashing: `hash(input, 'sha256' | 'sha512')`.
- HMAC: `hmac(input, secret, 'sha256' | 'sha512')`.
- CLI commands: `encrypt`, `decrypt`, `encrypt-file`, `decrypt-file`, `hash`, `hmac`.
- Zero runtime dependencies — uses only the Node.js built-in `crypto` module.
- scrypt key derivation (`N=16384, r=8, p=1`) with a fresh random salt per encryption.
- Random 12-byte IV per encryption for GCM.
- Jest test suite: 47 tests across `encrypt`, `hash`, `file`, and `cli` suites.
- MIT license.

[Unreleased]: https://github.com/mehmoodahmadq/cryptool/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/mehmoodahmadq/cryptool/releases/tag/v0.1.0
