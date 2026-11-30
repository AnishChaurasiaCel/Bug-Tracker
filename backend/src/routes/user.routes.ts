import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';
import { createUserSchema, listUsersQuerySchema, updateUserSchema } from '../validators/user.validator';

const router = Router();

router.use(requireAuth);

router.get('/', validateQuery(listUsersQuerySchema), userController.list);
router.post('/', validateBody(createUserSchema), userController.create);
router.patch('/:id', validateBody(updateUserSchema), userController.update);

export default router;
