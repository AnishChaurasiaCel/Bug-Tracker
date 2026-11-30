import { describe, expect, it } from 'vitest';
import { createBugSchema, listBugsQuerySchema, updateBugSchema } from './bug.validator';

describe('createBugSchema', () => {
  const validInput = {
    title: 'Login button broken',
    description: 'Clicking login does nothing',
    projectId: 'project-1',
    environment: 'PRODUCTION',
    severity: 'HIGH',
    priority: 'P2',
  };

  it('accepts a valid bug', () => {
    expect(createBugSchema.safeParse(validInput).success).toBe(true);
  });

  it('rejects an invalid severity', () => {
    const result = createBugSchema.safeParse({ ...validInput, severity: 'SUPER_BAD' });
    expect(result.success).toBe(false);
  });

  it('rejects an empty title', () => {
    const result = createBugSchema.safeParse({ ...validInput, title: '' });
    expect(result.success).toBe(false);
  });

  it('allows a null assigneeId (unassigned)', () => {
    const result = createBugSchema.safeParse({ ...validInput, assigneeId: null });
    expect(result.success).toBe(true);
  });
});

describe('updateBugSchema', () => {
  it('rejects an empty update payload', () => {
    expect(updateBugSchema.safeParse({}).success).toBe(false);
  });

  it('accepts a status-only update', () => {
    expect(updateBugSchema.safeParse({ status: 'RESOLVED' }).success).toBe(true);
  });

  it('rejects an invalid status value', () => {
    expect(updateBugSchema.safeParse({ status: 'DONE' }).success).toBe(false);
  });
});

describe('listBugsQuerySchema', () => {
  it('applies defaults when no filters are given', () => {
    const result = listBugsQuerySchema.parse({});
    expect(result).toMatchObject({ page: 1, pageSize: 20, sortBy: 'createdAt', sortOrder: 'desc' });
  });

  it('coerces page and pageSize from query-string values', () => {
    const result = listBugsQuerySchema.parse({ page: '3', pageSize: '50' });
    expect(result.page).toBe(3);
    expect(result.pageSize).toBe(50);
  });

  it('rejects a pageSize above the maximum', () => {
    expect(listBugsQuerySchema.safeParse({ pageSize: '500' }).success).toBe(false);
  });
});
