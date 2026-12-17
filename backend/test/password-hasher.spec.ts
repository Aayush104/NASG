import { describe, expect, it } from 'vitest';
import { hashAspNetIdentityPassword, verifyAspNetIdentityPassword } from '../src/auth/password-hasher.js';

describe('ASP.NET Identity password compatibility', () => {
  it('creates a v3 hash that can be verified', () => {
    const hash = hashAspNetIdentityPassword('Strong password 123!');

    expect(verifyAspNetIdentityPassword('Strong password 123!', hash)).toBe(true);
    expect(verifyAspNetIdentityPassword('wrong password', hash)).toBe(false);
  });

  it('rejects missing and malformed hashes without throwing', () => {
    expect(verifyAspNetIdentityPassword('password', null)).toBe(false);
    expect(verifyAspNetIdentityPassword('password', 'not-a-valid-identity-hash')).toBe(false);
  });
});
