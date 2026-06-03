import { Router } from 'express';
import { kpiController } from './kpi.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createKPISchema, updateKPISchema } from './kpi.schema';

const router = Router();

router.use(authenticate);

router.get('/', authorize('admin', 'manager'), kpiController.getAll);
router.post('/', authorize('admin', 'manager'), validate(createKPISchema), kpiController.create);
router.get('/mine', kpiController.getMyKPIs);
router.get('/trend/:employeeId', kpiController.getTrend);
router.get('/:id', kpiController.getById);
router.put('/:id', authorize('admin', 'manager'), validate(updateKPISchema), kpiController.update);

export default router;
