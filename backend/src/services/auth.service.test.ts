import { beforeEach, describe, expect, it, vi } from 'vitest';
import bcrypt from 'bcrypt';
import { prisma } from '../config/prisma';

vi.mock('../config/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock('bcrypt', () => ({
  default: {
    hash: vi.fn(),
    compare: vi.fn(),
  },
}));

vi.mock('jsonwebtoken', () => ({
  default: {
    sign: vi.fn(() => 'signed-token'),
  },
}));

import * as authService from './auth.service';

describe('auth.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('register', () => {
    it('throws 409 if the email is already taken', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: '1' } as any);

      await expect(
        authService.register({ email: 'a@example.com', password: 'password123', name: 'Alice' }),
      ).rejects.toMatchObject({ statusCode: 409 });
    });

    it('hashes the password and returns a token on success', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashed-password' as never);
      vi.mocked(prisma.user.create).mockResolvedValue({
        id: '1',
        email: 'a@example.com',
        name: 'Alice',
        passwordHash: 'hashed-password',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const result = await authService.register({ email: 'a@example.com', password: 'password123', name: 'Alice' });

      expect(bcrypt.hash).toHaveBeenCalledWith('password123', expect.any(Number));
      expect(result.token).toBe('signed-token');
      expect(result.user).not.toHaveProperty('passwordHash');
    });
  });

  describe('login', () => {
    it('throws 401 for an unknown email', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

      await expect(authService.login({ email: 'nobody@example.com', password: 'x' })).rejects.toMatchObject({
        statusCode: 401,
      });
    });

    it('throws 401 for a deactivated user', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: '1', isActive: false } as any);

      await expect(authService.login({ email: 'a@example.com', password: 'x' })).rejects.toMatchObject({
        statusCode: 401,
      });
    });

    it('throws 401 for an incorrect password', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: '1', isActive: true, passwordHash: 'hash' } as any);
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(authService.login({ email: 'a@example.com', password: 'wrong' })).rejects.toMatchObject({
        statusCode: 401,
      });
    });

    it('returns a token on successful login', async () => {
      vi.mocked(prisma.user.findUnique).mockResolvedValue({
        id: '1',
        isActive: true,
        passwordHash: 'hash',
        email: 'a@example.com',
        name: 'Alice',
      } as any);
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);

      const result = await authService.login({ email: 'a@example.com', password: 'correct' });
      expect(result.token).toBe('signed-token');
      expect(result.user.email).toBe('a@example.com');
    });
  });
});
