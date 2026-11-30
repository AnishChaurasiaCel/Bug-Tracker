import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as activityService from '../services/activity.service';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const activities = await activityService.listActivities(req.params.id);
  res.status(200).json({ success: true, data: activities });
});
