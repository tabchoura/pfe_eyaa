import { Router } from 'express';
import { userController } from './user.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { updateUserSchema } from './user.schema';

const router = Router();

router.use(authenticate);

router.get('/', authorize('admin'), userController.getAll);
router.get('/:id', userController.getById);
router.put('/:id', validate(updateUserSchema), userController.update);
router.delete('/:id', authorize('admin'), userController.deactivate);

export default router;
