import { Router } from 'express';
import { getWishlist, getWishlistIds, addToWishlist, removeFromWishlist } from '../controllers/wishlistController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { objectIdParam } from '../validators/product.js';

const router = Router();
router.use(protect); // every wishlist route requires login

router.get('/', getWishlist);
router.get('/ids', getWishlistIds);
router.post('/:productId', objectIdParam('productId'), validate, addToWishlist);
router.delete('/:productId', objectIdParam('productId'), validate, removeFromWishlist);

export default router;
