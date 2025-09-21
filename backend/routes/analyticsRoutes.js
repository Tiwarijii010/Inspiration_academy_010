import express from 'express';
import { 
  getStudentAnalytics, 
  getStudentDetailAnalytics, 
  // getClassAnalytics, 
  getQuestionAnalytics, 
  getQuestionDetailAnalytics 
} from '../controllers/analyticsController.js';

const router = express.Router();

// ================= STUDENTS =================
router.get('/students', getStudentAnalytics);               // summary list
router.get('/students/:studentId', getStudentDetailAnalytics); // detail view

// ================= CLASSES =================
// router.get('/classes', getClassAnalytics);

// ================= QUESTIONS =================
router.get('/questions', getQuestionAnalytics);              // summary list
router.get('/questions/:questionId', getQuestionDetailAnalytics); // detail view

export default router;
