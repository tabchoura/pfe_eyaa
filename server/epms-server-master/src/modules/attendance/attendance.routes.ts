import { Router } from 'express';
import { attendanceController } from './attendance.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';

const router = Router();

router.use(authenticate);

router.post('/clock-in', attendanceController.clockIn);
router.post('/clock-out', attendanceController.clockOut);
router.get('/me', attendanceController.getMyAttendance);
router.get('/summary/:employeeId', authorize('admin', 'manager'), attendanceController.getSummary);
router.get('/', authorize('admin', 'manager'), attendanceController.getAll);

export default router;
