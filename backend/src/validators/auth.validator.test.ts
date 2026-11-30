import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './auth.validator';

describe('registerSchema', () => {
  it('accepts a valid registration payload', () => {
    const result = registerSchema.safeParse({ email: 'a@example.com', password: 'password123', name: 'Alice' });
    expect(result.success).toBe(true);
  });

  it('rejects an invalid email', () => {
    const result = registerSchema.safeParse({ email: 'not-an-email', password: 'password123', name: 'Alice' });
    expect(result.success).toBe(false);
  });

  it('rejects a password shorter than 8 characters', () => {
    const result = registerSchema.safeParse({ email: 'a@example.com', password: 'short', name: 'Alice' });
    expect(result.success).toBe(false);
  });

  it('rejects a missing name', () => {
    const result = registerSchema.safeParse({ email: 'a@example.com', password: 'password123' });
    expect(result.success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('accepts a valid login payload', () => {
    const result = loginSchema.safeParse({ email: 'a@example.com', password: 'anything' });
    expect(result.success).toBe(true);
  });

  it('rejects an empty password', () => {
    const result = loginSchema.safeParse({ email: 'a@example.com', password: '' });
    expect(result.success).toBe(false);
  });
});
