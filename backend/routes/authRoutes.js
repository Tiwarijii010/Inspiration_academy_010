// routes/authRoutes.js
import express from 'express';
import { registerStudent, loginUser } from '../controllers/authController.js';

const router = express.Router();

// Register as student
router.post('/register', registerStudent);

// Login (admin or student)
router.post('/login', loginUser);

export default router;
