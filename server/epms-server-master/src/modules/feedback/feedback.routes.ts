import { Router } from 'express';
import { feedbackController } from './feedback.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createFeedbackSchema } from './feedback.schema';

const router = Router();

router.use(authenticate);

router.post('/', authorize('admin', 'manager'), validate(createFeedbackSchema), feedbackController.create);
router.get('/me', feedbackController.getMyFeedback);
router.get('/employee/:id', authorize('admin', 'manager'), feedbackController.getForEmployee);

export default router;
