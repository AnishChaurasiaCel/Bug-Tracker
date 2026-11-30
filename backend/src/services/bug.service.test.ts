import { beforeEach, describe, expect, it, vi } from 'vitest';
import { prisma } from '../config/prisma';

vi.mock('../config/prisma', () => ({
  prisma: {
    project: { findUnique: vi.fn() },
    user: { findUnique: vi.fn() },
    bug: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    bugActivity: { createMany: vi.fn() },
  },
}));

import * as bugService from './bug.service';

const baseBug = {
  id: 'bug-1',
  title: 'Old title',
  description: 'desc',
  projectId: 'project-1',
  environment: 'DEVELOPMENT',
  severity: 'LOW',
  priority: 'P4',
  status: 'OPEN',
  assigneeId: null,
  reporterId: 'user-1',
  resolutionDetails: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('bug.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createBug', () => {
    it('throws 404 when the project does not exist', async () => {
      vi.mocked(prisma.project.findUnique).mockResolvedValue(null);

      await expect(
        bugService.createBug(
          { title: 't', description: 'd', projectId: 'missing', environment: 'DEVELOPMENT', severity: 'LOW', priority: 'P4' },
          'user-1',
        ),
      ).rejects.toMatchObject({ statusCode: 404 });
    });

    it('throws 404 when the assignee does not exist', async () => {
      vi.mocked(prisma.project.findUnique).mockResolvedValue({ id: 'project-1' } as any);
      vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

      await expect(
        bugService.createBug(
          {
            title: 't',
            description: 'd',
            projectId: 'project-1',
            environment: 'DEVELOPMENT',
            severity: 'LOW',
            priority: 'P4',
            assigneeId: 'missing-user',
          },
          'user-1',
        ),
      ).rejects.toMatchObject({ statusCode: 404 });
    });

    it('creates the bug with the given reporterId', async () => {
      vi.mocked(prisma.project.findUnique).mockResolvedValue({ id: 'project-1' } as any);
      vi.mocked(prisma.bug.create).mockResolvedValue(baseBug as any);

      await bugService.createBug(
        { title: 't', description: 'd', projectId: 'project-1', environment: 'DEVELOPMENT', severity: 'LOW', priority: 'P4' },
        'user-1',
      );

      expect(prisma.bug.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ reporterId: 'user-1' }) }),
      );
    });
  });

  describe('updateBug', () => {
    it('throws 404 when the bug does not exist', async () => {
      vi.mocked(prisma.bug.findUnique).mockResolvedValue(null);

      await expect(bugService.updateBug('missing', { status: 'RESOLVED' }, 'user-1')).rejects.toMatchObject({
        statusCode: 404,
      });
    });

    it('logs an activity entry when the status actually changes', async () => {
      vi.mocked(prisma.bug.findUnique).mockResolvedValue(baseBug as any);
      vi.mocked(prisma.bug.update).mockResolvedValue({ ...baseBug, status: 'IN_PROGRESS' } as any);

      await bugService.updateBug('bug-1', { status: 'IN_PROGRESS' }, 'user-2');

      expect(prisma.bugActivity.createMany).toHaveBeenCalledWith({
        data: [{ bugId: 'bug-1', userId: 'user-2', field: 'status', oldValue: 'OPEN', newValue: 'IN_PROGRESS' }],
      });
    });

    it('does not log an activity entry when the value is unchanged', async () => {
      vi.mocked(prisma.bug.findUnique).mockResolvedValue(baseBug as any);
      vi.mocked(prisma.bug.update).mockResolvedValue(baseBug as any);

      await bugService.updateBug('bug-1', { status: 'OPEN' }, 'user-2');

      expect(prisma.bugActivity.createMany).not.toHaveBeenCalled();
    });
  });

  describe('deleteBug', () => {
    it('throws 404 when the bug does not exist', async () => {
      vi.mocked(prisma.bug.findUnique).mockResolvedValue(null);
      await expect(bugService.deleteBug('missing')).rejects.toMatchObject({ statusCode: 404 });
    });

    it('deletes the bug when it exists', async () => {
      vi.mocked(prisma.bug.findUnique).mockResolvedValue(baseBug as any);
      await bugService.deleteBug('bug-1');
      expect(prisma.bug.delete).toHaveBeenCalledWith({ where: { id: 'bug-1' } });
    });
  });

  describe('listBugs', () => {
    it('reports at least 1 total page even with zero results', async () => {
      vi.mocked(prisma.bug.count).mockResolvedValue(0);
      vi.mocked(prisma.bug.findMany).mockResolvedValue([]);

      const result = await bugService.listBugs({
        page: 1,
        pageSize: 20,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });

      expect(result.pagination.totalPages).toBe(1);
      expect(result.bugs).toEqual([]);
    });
  });
});
