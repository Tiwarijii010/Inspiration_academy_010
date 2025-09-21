import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';

import connectDB from './config/db.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import subjectRoutes from './routes/subjectRoutes.js';
import chapterRoutes from './routes/chapterRoutes.js';
import topicRoutes from './routes/topicRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

// Middlewares
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';
import adminOnly from './middlewares/adminMiddleware.js';
import alphaAdminOnly from './middlewares/alphaadminMiddleware.js';
import protect from './middlewares/authMiddleware.js';

dotenv.config();
connectDB();

const app = express();

// Allowed origins for CORS
const allowedOrigins = [
  'http://localhost:3000',
  'https://inspirationacademy010.web.app',
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.options('*', cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Public uploads folder
const uploadsDir = path.join(path.resolve(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
app.use('/uploads', express.static(uploadsDir));

// Root route
app.get('/', (req, res) => {
  res.send('Welcome to Inspiration Academy API');
});

// Middleware to allow admin OR alphaadmin
const adminOrAlphaAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'alphaadmin')) {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admins only.' });
  }
};

// Middleware for alphaadmin-only methods
const restrictAlphaAdminMethods = (req, res, next) => {
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    return protect(req, res, () => alphaAdminOnly(req, res, next));
  }
  if (req.method === 'GET') {
    return protect(req, res, () => adminOrAlphaAdmin(req, res, next));
  }
  next();
};

// API Routes
app.use('/api/auth', authRoutes);

// Student routes
app.use('/api/student', protect, studentRoutes);

// Admin routes (admin or alphaadmin)
app.use('/api/admin', protect, adminOrAlphaAdmin, adminRoutes);

// Question routes - admin only
app.use('/api/questions', protect, adminOnly, questionRoutes);

// Analytics routes
app.use('/api/analytics', protect, analyticsRoutes);

// Alphaadmin routes: Subjects, Chapters, Topics
app.use('/api/alphaadmin/subjects', restrictAlphaAdminMethods, subjectRoutes);
app.use('/api/alphaadmin/chapters', restrictAlphaAdminMethods, chapterRoutes);
app.use('/api/alphaadmin/topics', restrictAlphaAdminMethods, topicRoutes);

// Cloudinary / File upload route
app.use('/api/upload', uploadRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
