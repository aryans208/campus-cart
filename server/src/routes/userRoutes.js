import { Router } from 'express';
import { getSellerProfile, getSellerProducts } from '../controllers/userController.js';
import validate from '../middleware/validate.js';
import { objectIdParam } from '../validators/product.js';

const router = Router();

router.get('/:id', objectIdParam(), validate, getSellerProfile);
router.get('/:id/products', objectIdParam(), validate, getSellerProducts);

export default router;
