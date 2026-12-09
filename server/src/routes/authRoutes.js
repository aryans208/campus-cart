import { Router } from 'express';
import { register, login, getMe, updateMe, changePassword } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import { registerRules, loginRules, updateProfileRules, changePasswordRules } from '../validators/auth.js';

const router = Router();

router.post('/register', authLimiter, registerRules, validate, register);
router.post('/login', authLimiter, loginRules, validate, login);
router.get('/me', protect, getMe);
router.patch('/me', protect, updateProfileRules, validate, updateMe);
router.patch('/me/password', protect, authLimiter, changePasswordRules, validate, changePassword);

export default router;
