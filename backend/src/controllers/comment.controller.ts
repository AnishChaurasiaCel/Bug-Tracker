import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as commentService from '../services/comment.service';
import { AppError } from '../utils/AppError';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const comments = await commentService.listComments(req.params.bugId);
  res.status(200).json({ success: true, data: comments });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw new AppError(401, 'Unauthorized');
  }
  const comment = await commentService.createComment(req.params.bugId, req.userId, req.body.content);
  res.status(201).json({ success: true, data: comment });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw new AppError(401, 'Unauthorized');
  }
  const comment = await commentService.updateComment(req.params.commentId, req.userId, req.body.content);
  res.status(200).json({ success: true, data: comment });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw new AppError(401, 'Unauthorized');
  }
  await commentService.deleteComment(req.params.commentId, req.userId);
  res.status(204).send();
});
