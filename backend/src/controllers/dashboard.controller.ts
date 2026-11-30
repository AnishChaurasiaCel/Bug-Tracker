import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as dashboardService from '../services/dashboard.service';
import { AppError } from '../utils/AppError';

export const getSummary = asyncHandler(async (req: Request, res: Response) => {
  if (!req.userId) {
    throw new AppError(401, 'Unauthorized');
  }
  const summary = await dashboardService.getDashboardSummary(req.userId);
  res.status(200).json({ success: true, data: summary });
});
