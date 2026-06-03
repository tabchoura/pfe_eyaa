import { Router } from 'express';
import { leaveController } from './leave.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createLeaveSchema, updateLeaveStatusSchema } from './leave.schema';

const router = Router();

router.use(authenticate);

router.post('/', validate(createLeaveSchema), leaveController.create);
router.get('/me', leaveController.getMyLeaves);
router.get('/', authorize('admin', 'manager'), leaveController.getAll);
router.patch('/:id/status', authorize('admin', 'manager'), validate(updateLeaveStatusSchema), leaveController.updateStatus);

export default router;
