import { Router } from 'express';
import authRoutes from './auth.js';
import cowRoutes from './cows.js';
import txRoutes from './transactions.js';
import expenseRoutes from './expenses.js';
import medRoutes from './medicines.js';
import weightRoutes from './weights.js';
import feedingRoutes from './feeding.js';
import reportRoutes from './reports.js';
import exportRoutes from './export.js';
import scheduleRoutes from './schedule.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/api', requireAuth);
router.use('/api/cows', cowRoutes);
router.use('/api/transactions', txRoutes);
router.use('/api/expenses', expenseRoutes);
router.use('/api/medicines', medRoutes);
router.use('/api/weights', weightRoutes);
router.use('/api/feeding', feedingRoutes);
router.use('/api/reports', reportRoutes);
router.use('/api/export', exportRoutes);
router.use('/api/schedule', scheduleRoutes);

export default router;
