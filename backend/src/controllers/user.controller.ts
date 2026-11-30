import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as userService from '../services/user.service';
import { ListUsersQuery } from '../validators/user.validator';

export const list = asyncHandler(async (_req: Request, res: Response) => {
  const query = res.locals.validatedQuery as ListUsersQuery;
  const users = await userService.listUsers(query.includeInactive);
  res.status(200).json({ success: true, data: users });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.createUser(req.body);
  res.status(201).json({ success: true, data: user });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.updateUser(req.params.id, req.body);
  res.status(200).json({ success: true, data: user });
});
