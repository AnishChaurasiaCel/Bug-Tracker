import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { getBugById } from './bug.service';

const authorSelect = { select: { id: true, name: true } } as const;

export async function listComments(bugId: string) {
  await getBugById(bugId);
  return prisma.comment.findMany({
    where: { bugId },
    orderBy: { createdAt: 'asc' },
    include: { author: authorSelect },
  });
}

export async function createComment(bugId: string, authorId: string, content: string) {
  await getBugById(bugId);
  return prisma.comment.create({
    data: { bugId, authorId, content },
    include: { author: authorSelect },
  });
}

async function getOwnedComment(commentId: string, authorId: string) {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) {
    throw new AppError(404, 'Comment not found');
  }
  if (comment.authorId !== authorId) {
    throw new AppError(403, 'You can only modify your own comments');
  }
  return comment;
}

export async function updateComment(commentId: string, authorId: string, content: string) {
  await getOwnedComment(commentId, authorId);
  return prisma.comment.update({
    where: { id: commentId },
    data: { content },
    include: { author: authorSelect },
  });
}

export async function deleteComment(commentId: string, authorId: string) {
  await getOwnedComment(commentId, authorId);
  await prisma.comment.delete({ where: { id: commentId } });
}
