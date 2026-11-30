import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { CreateProjectInput, UpdateProjectInput } from '../validators/project.validator';

const memberInclude = {
  members: { include: { user: { select: { id: true, name: true, email: true } } } },
  _count: { select: { bugs: true } },
} as const;

export async function listProjects() {
  return prisma.project.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { bugs: true, members: true } } },
  });
}

export async function getProjectById(id: string) {
  const project = await prisma.project.findUnique({ where: { id }, include: memberInclude });
  if (!project) {
    throw new AppError(404, 'Project not found');
  }
  return project;
}

export async function createProject(input: CreateProjectInput) {
  const existing = await prisma.project.findUnique({ where: { name: input.name } });
  if (existing) {
    throw new AppError(409, 'A project with this name already exists');
  }
  return prisma.project.create({ data: { name: input.name, description: input.description ?? null } });
}

export async function updateProject(id: string, input: UpdateProjectInput) {
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Project not found');
  }

  if (input.name && input.name !== existing.name) {
    const nameTaken = await prisma.project.findUnique({ where: { name: input.name } });
    if (nameTaken) {
      throw new AppError(409, 'A project with this name already exists');
    }
  }

  return prisma.project.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.description !== undefined && { description: input.description }),
    },
  });
}

export async function addMember(projectId: string, userId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    throw new AppError(404, 'Project not found');
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(404, 'User not found');
  }

  const existingMembership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
  });
  if (existingMembership) {
    throw new AppError(409, 'User is already a member of this project');
  }

  return prisma.projectMember.create({
    data: { projectId, userId },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
}

export async function removeMember(projectId: string, userId: string) {
  const existingMembership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
  });
  if (!existingMembership) {
    throw new AppError(404, 'Membership not found');
  }
  await prisma.projectMember.delete({ where: { projectId_userId: { projectId, userId } } });
}
