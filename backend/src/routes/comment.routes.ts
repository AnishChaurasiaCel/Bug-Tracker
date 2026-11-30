import { Router } from 'express';
import * as commentController from '../controllers/comment.controller';
import { validateBody } from '../middleware/validate.middleware';
import { createCommentSchema, updateCommentSchema } from '../validators/comment.validator';

const router = Router({ mergeParams: true });

router.get('/', commentController.list);
router.post('/', validateBody(createCommentSchema), commentController.create);
router.patch('/:commentId', validateBody(updateCommentSchema), commentController.update);
router.delete('/:commentId', commentController.remove);

export default router;
