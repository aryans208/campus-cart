import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import productRoutes from './productRoutes.js';
import wishlistRoutes from './wishlistRoutes.js';
import reportRoutes from './reportRoutes.js';
import { CATEGORIES, CONDITIONS, REPORT_REASONS } from '../config/constants.js';

const router = Router();

// Health check for Render and uptime monitors. Reports DB state, but not secrets.
router.get('/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    service: 'campus-cart-api',
    status: dbReady ? 'ok' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Lets the frontend build its dropdowns from one source of truth
router.get('/meta', (req, res) => res.json({ success: true, categories: CATEGORIES, conditions: CONDITIONS, reportReasons: REPORT_REASONS }));

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/reports', reportRoutes);

export default router;
