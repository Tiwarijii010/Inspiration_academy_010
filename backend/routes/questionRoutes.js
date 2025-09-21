import express from 'express';
import {
  getFilteredQuestions,
  updateQuestion,
  deleteQuestion,
} from '../controllers/questionController.js';
import protect from '../middlewares/authMiddleware.js';
import adminOnly from '../middlewares/adminMiddleware.js';

const router = express.Router();

// Routes accessible only by admin users
router.use(protect, adminOnly);

// Get filtered questions with hierarchical filtering support (subject > chapter > topic > className)
router.get('/', getFilteredQuestions);

// Update a question by id
router.put('/:id', updateQuestion);

// Delete a question by id
router.delete('/:id', deleteQuestion);

export default router;
