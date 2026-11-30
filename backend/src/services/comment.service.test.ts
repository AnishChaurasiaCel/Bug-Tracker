import { beforeEach, describe, expect, it, vi } from 'vitest';
import { prisma } from '../config/prisma';

vi.mock('../config/prisma', () => ({
  prisma: {
    bug: { findUnique: vi.fn() },
    comment: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

import * as commentService from './comment.service';

describe('comment.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createComment', () => {
    it('throws 404 if the bug does not exist', async () => {
      vi.mocked(prisma.bug.findUnique).mockResolvedValue(null);

      await expect(commentService.createComment('missing-bug', 'user-1', 'hello')).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe('updateComment', () => {
    it('throws 404 if the comment does not exist', async () => {
      vi.mocked(prisma.comment.findUnique).mockResolvedValue(null);

      await expect(commentService.updateComment('missing', 'user-1', 'edited')).rejects.toMatchObject({
        statusCode: 404,
      });
    });

    it('throws 403 if the comment belongs to a different user', async () => {
      vi.mocked(prisma.comment.findUnique).mockResolvedValue({ id: 'c1', authorId: 'someone-else' } as any);

      await expect(commentService.updateComment('c1', 'user-1', 'edited')).rejects.toMatchObject({ statusCode: 403 });
    });

    it('updates the comment when the author matches', async () => {
      vi.mocked(prisma.comment.findUnique).mockResolvedValue({ id: 'c1', authorId: 'user-1' } as any);
      vi.mocked(prisma.comment.update).mockResolvedValue({ id: 'c1', content: 'edited' } as any);

      const result = await commentService.updateComment('c1', 'user-1', 'edited');
      expect(result.content).toBe('edited');
    });
  });

  describe('deleteComment', () => {
    it('throws 403 if the comment belongs to a different user', async () => {
      vi.mocked(prisma.comment.findUnique).mockResolvedValue({ id: 'c1', authorId: 'someone-else' } as any);

      await expect(commentService.deleteComment('c1', 'user-1')).rejects.toMatchObject({ statusCode: 403 });
    });

    it('deletes the comment when the author matches', async () => {
      vi.mocked(prisma.comment.findUnique).mockResolvedValue({ id: 'c1', authorId: 'user-1' } as any);

      await commentService.deleteComment('c1', 'user-1');
      expect(prisma.comment.delete).toHaveBeenCalledWith({ where: { id: 'c1' } });
    });
  });
});
