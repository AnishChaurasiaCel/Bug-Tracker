import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import { prisma } from './config/prisma';

vi.mock('./config/prisma', () => ({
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
    verify: vi.fn(),
  },
}));

import app from './app';

describe('app', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('GET /api/does-not-exist returns 404', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/auth/register rejects an invalid payload with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.details).toBeInstanceOf(Array);
  });

  it('POST /api/auth/register creates a user on a valid payload', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    vi.mocked(bcrypt.hash).mockResolvedValue('hashed' as never);
    vi.mocked(prisma.user.create).mockResolvedValue({
      id: '1',
      email: 'a@example.com',
      name: 'Alice',
      passwordHash: 'hashed',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'a@example.com', password: 'password123', name: 'Alice' });

    expect(res.status).toBe(201);
    expect(res.body.data.token).toBe('signed-token');
    expect(res.body.data.user.email).toBe('a@example.com');
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('GET /api/auth/me requires authentication', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /api/bugs requires authentication', async () => {
    const res = await request(app).get('/api/bugs');
    expect(res.status).toBe(401);
  });
});
