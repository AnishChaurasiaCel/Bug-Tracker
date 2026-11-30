import { beforeEach, describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';
import { requireAuth } from './auth.middleware';

vi.mock('jsonwebtoken', () => ({
  default: { verify: vi.fn() },
}));

function createMockReq(headers: Record<string, string> = {}) {
  return { headers } as unknown as Request;
}

describe('requireAuth', () => {
  const res = {} as Response;
  let next: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    next = vi.fn();
  });

  it('rejects when no Authorization header is present', () => {
    requireAuth(createMockReq(), res, next as unknown as NextFunction);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
  });

  it('rejects a malformed Authorization header', () => {
    requireAuth(createMockReq({ authorization: 'Token abc' }), res, next as unknown as NextFunction);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
  });

  it('rejects when token verification throws', () => {
    vi.mocked(jwt.verify).mockImplementation(() => {
      throw new Error('bad token');
    });
    requireAuth(createMockReq({ authorization: 'Bearer bad-token' }), res, next as unknown as NextFunction);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
  });

  it('sets req.userId and calls next() with no error for a valid token', () => {
    vi.mocked(jwt.verify).mockReturnValue({ sub: 'user-1' } as never);
    const req = createMockReq({ authorization: 'Bearer good-token' });
    requireAuth(req, res, next as unknown as NextFunction);
    expect(req.userId).toBe('user-1');
    expect(next).toHaveBeenCalledWith();
  });
});
