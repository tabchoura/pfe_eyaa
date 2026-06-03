import { Router } from 'express';
import multer from 'multer';
import { employeeController } from './employee.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createEmployeeSchema, updateEmployeeSchema } from './employee.schema';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'));
  },
});

router.use(authenticate);

router.get('/', authorize('admin', 'manager'), employeeController.getAll);
router.post('/analyze-cv', authorize('admin', 'manager'), upload.single('cv'), employeeController.analyzeCv);
router.post('/', authorize('admin'), validate(createEmployeeSchema), employeeController.create);
router.get('/:id', employeeController.getById);
router.put('/:id', authorize('admin', 'manager'), validate(updateEmployeeSchema), employeeController.update);

export default router;
