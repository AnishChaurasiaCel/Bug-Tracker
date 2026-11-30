import { prisma } from '../config/prisma';
import { getBugById } from './bug.service';

export async function listActivities(bugId: string) {
  await getBugById(bugId);
  return prisma.bugActivity.findMany({
    where: { bugId },
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { id: true, name: true } } },
  });
}
