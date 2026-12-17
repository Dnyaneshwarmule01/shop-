import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  getAllCategories,
} from '../controllers/categoryController.js';

const router = Router();

router.get('/', getAllCategories);
router.post('/', createCategory);
router.delete('/:name', deleteCategory);

export default router;
