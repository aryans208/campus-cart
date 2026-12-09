import { Router } from 'express';
import * as c from '../controllers/productController.js';
import { createReport } from '../controllers/reportController.js';
import { protect, optionalAuth, restrictTo } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { uploadImages } from '../middleware/upload.js';
import { writeLimiter } from '../middleware/rateLimiters.js';
import {
  objectIdParam, createProductRules, updateProductRules, statusRules, listQueryRules, reportRules,
} from '../validators/product.js';

const router = Router();
const id = [objectIdParam(), validate];

// Static paths must be declared before "/:id" or they would be treated as ids
router.get('/', listQueryRules, validate, c.listProducts);
router.get('/suggestions', c.searchSuggestions);
router.get('/by-ids', c.getByIds);
router.get('/recommended', optionalAuth, c.getRecommended);
router.get('/mine', protect, c.getMyProducts);

router.post('/', protect, writeLimiter, uploadImages, createProductRules, validate, c.createProduct);

router.get('/:id', id, optionalAuth, c.getProduct);
router.patch('/:id', protect, id, uploadImages, updateProductRules, validate, c.updateProduct);
router.delete('/:id', protect, id, c.deleteProduct);
router.patch('/:id/status', protect, id, statusRules, validate, c.setStatus);
router.patch('/:id/feature', protect, restrictTo('admin'), id, c.setFeatured);
router.get('/:id/related', id, c.getRelated);
router.get('/:id/contact', protect, id, c.getContact);
router.post('/:id/report', protect, writeLimiter, id, reportRules, validate, createReport);

export default router;
