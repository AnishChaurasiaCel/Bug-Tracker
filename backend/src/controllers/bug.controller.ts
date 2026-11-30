import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as bugService from '../services/bug.service';
import { AppError } from '../utils/AppError';
import { ListBugsQuery } from '../validators/bug.validator';

export const list = asyncHandler(async (_req: Request, res: Response) => {
  const query = res.locals.validatedQuery as ListBugsQuery;
  const result = await bugService.listBugs(query);
  res.status(200).json({ success: true, data: result });
});

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const bug = await bugService.getBugById(req.params.id);
  res.status(200).json({ success: true, data: bug });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw new AppError(401, 'Unauthorized');
  }
  const bug = await bugService.createBug(req.body, req.userId);
  res.status(201).json({ success: true, data: bug });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw new AppError(401, 'Unauthorized');
  }
  const bug = await bugService.updateBug(req.params.id, req.body, req.userId);
  res.status(200).json({ success: true, data: bug });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await bugService.deleteBug(req.params.id);
  res.status(204).send();
});
