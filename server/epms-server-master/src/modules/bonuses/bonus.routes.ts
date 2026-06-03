import { Router } from 'express';
import { bonusController } from './bonus.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createBonusSanctionSchema } from './bonus.schema';

const router = Router();

router.use(authenticate);

router.get('/', authorize('admin', 'manager'), bonusController.getAll);
router.post('/', authorize('admin', 'manager'), validate(createBonusSanctionSchema), bonusController.create);
router.get('/employee/:id', bonusController.getForEmployee);
router.patch('/:id/acknowledge', bonusController.acknowledge);

export default router;
