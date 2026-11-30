import { prisma } from '../config/prisma';
import { BUG_PRIORITIES, BUG_STATUSES } from '../utils/bugEnums';

const bugSummarySelect = {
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
} as const;

export async function getDashboardSummary(userId: string) {
  const [
    totalBugs,
    openBugs,
    inProgressBugs,
    resolvedBugs,
    closedBugs,
    reopenedBugs,
    criticalHighPriorityCount,
    assignedToMeCount,
    statusGroups,
    priorityGroups,
    recentlyCreated,
    recentlyUpdated,
  ] = await Promise.all([
    prisma.bug.count(),
    prisma.bug.count({ where: { status: 'OPEN' } }),
    prisma.bug.count({ where: { status: 'IN_PROGRESS' } }),
    prisma.bug.count({ where: { status: 'RESOLVED' } }),
    prisma.bug.count({ where: { status: 'CLOSED' } }),
    prisma.bug.count({ where: { status: 'REOPENED' } }),
    prisma.bug.count({ where: { severity: { in: ['CRITICAL', 'HIGH'] } } }),
    prisma.bug.count({ where: { assigneeId: userId } }),
    prisma.bug.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.bug.groupBy({ by: ['priority'], _count: { _all: true } }),
    prisma.bug.findMany({ orderBy: { createdAt: 'desc' }, take: 5, select: bugSummarySelect }),
    prisma.bug.findMany({ orderBy: { updatedAt: 'desc' }, take: 5, select: bugSummarySelect }),
  ]);

  const statusCounts = new Map(statusGroups.map((g) => [g.status, g._count._all]));
  const priorityCounts = new Map(priorityGroups.map((g) => [g.priority, g._count._all]));

  return {
    totalBugs,
    openBugs,
    inProgressBugs,
    resolvedBugs,
    closedBugs,
    reopenedBugs,
    criticalHighPriorityCount,
    assignedToMeCount,
    statusDistribution: BUG_STATUSES.map((status) => ({ status, count: statusCounts.get(status) ?? 0 })),
    priorityDistribution: BUG_PRIORITIES.map((priority) => ({ priority, count: priorityCounts.get(priority) ?? 0 })),
    recentlyCreated,
    recentlyUpdated,
  };
}
