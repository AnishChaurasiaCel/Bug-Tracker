import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as projectService from '../services/project.service';

export const list = asyncHandler(async (_req: Request, res: Response) => {
  const projects = await projectService.listProjects();
  res.status(200).json({ success: true, data: projects });
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.getProjectById(req.params.id);
  res.status(200).json({ success: true, data: project });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.createProject(req.body);
  res.status(201).json({ success: true, data: project });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.updateProject(req.params.id, req.body);
  res.status(200).json({ success: true, data: project });
});

export const addMember = asyncHandler(async (req: Request, res: Response) => {
  const membership = await projectService.addMember(req.params.id, req.body.userId);
  res.status(201).json({ success: true, data: membership });
});

export const removeMember = asyncHandler(async (req: Request, res: Response) => {
  await projectService.removeMember(req.params.id, req.params.userId);
  res.status(204).send();
});
