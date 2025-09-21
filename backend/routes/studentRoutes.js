// routes/studentRoutes.js
import express from 'express';
import {
  getClassQuestions,
  getQuestionById,
  recordStepClick,
  markStepForReview,
  markDoubtStep,       // ✅ new import
  completeQuestion,
  saveStepTime,
} from '../controllers/studentController.js';
// import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

// NOTE: server.js applies `protect` before this router

// Questions for the logged-in student's class
router.get('/questions', getClassQuestions);

// Get a single question
router.get('/questions/:id', getQuestionById);

// Step click (accepts optional timeTaken)
router.post('/step-click', recordStepClick);

// 🔖 Mark/unmark a step for review
router.post('/mark-for-review', markStepForReview);

// ❓ Mark/unmark a step as doubt
router.post('/mark-doubt-step', markDoubtStep);

router.post('/save-time', saveStepTime);

// ✅ Complete question (accepts totalTimeSpent)
router.post('/complete-question', completeQuestion);

export default router;
