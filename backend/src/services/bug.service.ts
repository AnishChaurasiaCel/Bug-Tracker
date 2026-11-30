import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { CreateBugInput, ListBugsQuery, UpdateBugInput } from '../validators/bug.validator';

const bugListSelect = {
  id: true,
  title: true,
  status: true,
  severity: true,
  priority: true,
  createdAt: true,
  updatedAt: true,
  project: { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true } },
  reporter: { select: { id: true, name: true } },
} satisfies Prisma.BugSelect;

const bugDetailInclude = {
  project: { select: { id: true, name: true } },
  assignee: { select: { id: true, name: true, email: true } },
  reporter: { select: { id: true, name: true, email: true } },
} satisfies Prisma.BugInclude;

async function assertProjectExists(projectId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    throw new AppError(404, 'Project not found');
  }
}

async function assertAssigneeExists(assigneeId: string) {
  const user = await prisma.user.findUnique({ where: { id: assigneeId } });
  if (!user || !user.isActive) {
    throw new AppError(404, 'Assignee not found');
  }
}

export async function listBugs(query: ListBugsQuery) {
  const { page, pageSize, search, status, severity, priority, projectId, assigneeId, sortBy, sortOrder } = query;

  const where: Prisma.BugWhereInput = {
    ...(status && { status }),
    ...(severity && { severity }),
    ...(priority && { priority }),
    ...(projectId && { projectId }),
    ...(assigneeId && { assigneeId }),
    ...(search && {
      OR: [{ title: { contains: search, mode: 'insensitive' } }, { id: search }],
    }),
  };

  const [total, bugs] = await Promise.all([
    prisma.bug.count({ where }),
    prisma.bug.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: bugListSelect,
    }),
  ]);

  return {
    bugs,
    pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  };
}

export async function getBugById(id: string) {
  const bug = await prisma.bug.findUnique({ where: { id }, include: bugDetailInclude });
  if (!bug) {
    throw new AppError(404, 'Bug not found');
  }
  return bug;
}

export async function createBug(input: CreateBugInput, reporterId: string) {
  await assertProjectExists(input.projectId);
  if (input.assigneeId) {
    await assertAssigneeExists(input.assigneeId);
  }

  return prisma.bug.create({
    data: {
      title: input.title,
      description: input.description,
      projectId: input.projectId,
      environment: input.environment,
      severity: input.severity,
      priority: input.priority,
      assigneeId: input.assigneeId ?? null,
      reporterId,
    },
    include: bugDetailInclude,
  });
}

const ACTIVITY_FIELDS = [
  'title',
  'description',
  'projectId',
  'environment',
  'severity',
  'priority',
  'status',
  'assigneeId',
  'resolutionDetails',
] as const;

function diffBugFields(existing: Record<string, unknown>, input: UpdateBugInput) {
  const changes: { field: string; oldValue: string | null; newValue: string | null }[] = [];
  for (const field of ACTIVITY_FIELDS) {
    if (input[field] === undefined) continue;
    const oldValue = existing[field];
    const newValue = input[field];
    if (oldValue === newValue) continue;
    changes.push({
      field,
      oldValue: oldValue === null || oldValue === undefined ? null : String(oldValue),
      newValue: newValue === null || newValue === undefined ? null : String(newValue),
    });
  }
  return changes;
}

export async function updateBug(id: string, input: UpdateBugInput, actorUserId: string) {
  const existing = await prisma.bug.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Bug not found');
  }

  if (input.projectId) {
    await assertProjectExists(input.projectId);
  }
  if (input.assigneeId) {
    await assertAssigneeExists(input.assigneeId);
  }

  const changes = diffBugFields(existing, input);

  const updated = await prisma.bug.update({
    where: { id },
    data: {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.projectId !== undefined && { projectId: input.projectId }),
      ...(input.environment !== undefined && { environment: input.environment }),
      ...(input.severity !== undefined && { severity: input.severity }),
      ...(input.priority !== undefined && { priority: input.priority }),
      ...(input.status !== undefined && { status: input.status }),
      ...(input.assigneeId !== undefined && { assigneeId: input.assigneeId }),
      ...(input.resolutionDetails !== undefined && { resolutionDetails: input.resolutionDetails }),
    },
    include: bugDetailInclude,
  });

  if (changes.length > 0) {
    await prisma.bugActivity.createMany({
      data: changes.map((change) => ({ bugId: id, userId: actorUserId, ...change })),
    });
  }

  return updated;
}

export async function deleteBug(id: string) {
  const existing = await prisma.bug.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Bug not found');
  }
  await prisma.bug.delete({ where: { id } });
}
