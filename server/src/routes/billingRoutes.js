import { Router } from 'express';
import { getAllBills, createBill } from '../controllers/billingController.js';

const router = Router();

router.get('/', getAllBills);
router.post('/', createBill);

export default router;
