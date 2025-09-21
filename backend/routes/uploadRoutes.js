import express from 'express';
import upload from '../middlewares/uploadMiddleware.js';
import { uploadImage } from '../controllers/uploadController.js';
import protect from '../middlewares/authMiddleware.js';
import adminOnly from '../middlewares/adminMiddleware.js';

const router = express.Router();

router.post('/', protect, adminOnly, upload.single('file'), uploadImage);

export default router;
