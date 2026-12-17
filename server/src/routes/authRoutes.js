import { Router } from 'express';
import { login, updateProfile } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();
router.post('/login', login);
router.put('/profile', requireAuth, updateProfile);

export default router;
