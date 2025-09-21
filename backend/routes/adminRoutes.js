import express from 'express';
import {
  approveStudent,
  getStudents,               // ✅ updated controller
  createQuestionManual,
  createQuestionWithGPT,
} from '../controllers/adminController.js';
// import { getCombinedAnalytics } from '../controllers/analyticsController.js';
import protect from '../middlewares/authMiddleware.js';
import adminOnly from '../middlewares/adminMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly); // All routes are admin-only

// Approve a student
router.put('/approve/:id', approveStudent);

// ✅ Get students (pending or all, with optional class filter)
router.get('/pending-students', getStudents);

// Manual question creation
router.post('/create-question/manual', createQuestionManual);

// GPT-assisted question creation
router.post('/create-question/gpt', createQuestionWithGPT);

// Combined analytics with filters (Subject, Chapter, Topic, Class)
// router.get('/combined-analytics', getCombinedAnalytics);

export default router;
