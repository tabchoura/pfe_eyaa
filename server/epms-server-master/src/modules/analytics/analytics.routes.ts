import { Router } from 'express';
import { analyticsController } from './analytics.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

router.get('/dashboard', authorize('admin'), analyticsController.getDashboard);
router.get('/team/:managerId', authorize('admin', 'manager'), analyticsController.getTeamAnalytics);
router.get('/employee/:id', analyticsController.getEmployeeAnalytics);
router.get('/ai-summary/:id', authorize('admin', 'manager'), analyticsController.getAISummary);

export default router;
