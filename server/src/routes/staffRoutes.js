import { Router } from 'express';
import {
  getAllStaff,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '../controllers/staffController.js';

const router = Router();

router.get('/', getAllStaff);
router.post('/', createEmployee);
router.put('/:id', updateEmployee);
router.delete('/:id', deleteEmployee);

export default router;
