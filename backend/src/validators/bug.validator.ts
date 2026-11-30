import { z } from 'zod';
import { BUG_ENVIRONMENTS, BUG_PRIORITIES, BUG_SEVERITIES, BUG_STATUSES } from '../utils/bugEnums';

export const createBugSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().min(1, 'Description is required'),
  projectId: z.string().min(1),
  environment: z.enum(BUG_ENVIRONMENTS),
  severity: z.enum(BUG_SEVERITIES),
  priority: z.enum(BUG_PRIORITIES),
  assigneeId: z.string().min(1).nullable().optional(),
});

export const updateBugSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().min(1).optional(),
    projectId: z.string().min(1).optional(),
    environment: z.enum(BUG_ENVIRONMENTS).optional(),
    severity: z.enum(BUG_SEVERITIES).optional(),
    priority: z.enum(BUG_PRIORITIES).optional(),
    status: z.enum(BUG_STATUSES).optional(),
    assigneeId: z.string().min(1).nullable().optional(),
    resolutionDetails: z.string().trim().nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'At least one field must be provided' });

export const listBugsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).optional(),
  status: z.enum(BUG_STATUSES).optional(),
  severity: z.enum(BUG_SEVERITIES).optional(),
  priority: z.enum(BUG_PRIORITIES).optional(),
  projectId: z.string().min(1).optional(),
  assigneeId: z.string().min(1).optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'title', 'status', 'severity', 'priority']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateBugInput = z.infer<typeof createBugSchema>;
export type UpdateBugInput = z.infer<typeof updateBugSchema>;
export type ListBugsQuery = z.infer<typeof listBugsQuerySchema>;
