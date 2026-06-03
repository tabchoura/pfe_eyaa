import { Router } from 'express';
import { taskController } from './task.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from './task.schema';

const router = Router();

router.use(authenticate);

router.get('/', taskController.getAll);
router.post('/', authorize('admin', 'manager'), validate(createTaskSchema), taskController.create);
router.get('/:id', taskController.getById);
router.put('/:id', authorize('admin', 'manager'), validate(updateTaskSchema), taskController.update);
router.patch('/:id/status', validate(updateTaskStatusSchema), taskController.updateStatus);
router.delete('/:id', authorize('admin'), taskController.delete);

export default router;
