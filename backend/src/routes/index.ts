import { Router } from 'express';
import authRoutes from './auth.routes';
import dashboardRoutes from './dashboard.routes';
import bugRoutes from './bug.routes';
import projectRoutes from './project.routes';
import userRoutes from './user.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/bugs', bugRoutes);
router.use('/projects', projectRoutes);
router.use('/users', userRoutes);

export default router;
