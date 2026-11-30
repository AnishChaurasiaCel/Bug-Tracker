import { Router } from 'express';
import * as bugController from '../controllers/bug.controller';
import * as activityController from '../controllers/activity.controller';
import commentRoutes from './comment.routes';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';
import { createBugSchema, listBugsQuerySchema, updateBugSchema } from '../validators/bug.validator';

const router = Router();

router.use(requireAuth);

router.get('/', validateQuery(listBugsQuerySchema), bugController.list);
router.get('/:id', bugController.getById);
router.post('/', validateBody(createBugSchema), bugController.create);
router.patch('/:id', validateBody(updateBugSchema), bugController.update);
router.delete('/:id', bugController.remove);

router.get('/:id/activities', activityController.list);
router.use('/:bugId/comments', commentRoutes);

export default router;
