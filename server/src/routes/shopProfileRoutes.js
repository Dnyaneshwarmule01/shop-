import { Router } from 'express';
import { getShopProfile } from '../controllers/shopProfileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requireAuth, getShopProfile);

export default router;
