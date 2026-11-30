import { Router } from 'express';
import * as projectController from '../controllers/project.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { addMemberSchema, createProjectSchema, updateProjectSchema } from '../validators/project.validator';

const router = Router();

router.use(requireAuth);

router.get('/', projectController.list);
router.get('/:id', projectController.getById);
router.post('/', validateBody(createProjectSchema), projectController.create);
router.patch('/:id', validateBody(updateProjectSchema), projectController.update);
router.post('/:id/members', validateBody(addMemberSchema), projectController.addMember);
router.delete('/:id/members/:userId', projectController.removeMember);

export default router;
