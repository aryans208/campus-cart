import { Router } from 'express';
import { listReports, updateReport } from '../controllers/reportController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { objectIdParam } from '../validators/product.js';

const router = Router();
router.use(protect, restrictTo('admin'));

router.get('/', listReports);
router.patch('/:id', objectIdParam(), validate, updateReport);

export default router;
