import express from "express";
import { addSubject, getSubjectsByClass, updateSubject, deleteSubject } from "../controllers/subjectController.js";
import protect from "../middlewares/authMiddleware.js";
import alphaAdminOnly from "../middlewares/alphaadminMiddleware.js";

const router = express.Router();

// POST: Only alphaadmins can add subjects
router.post("/", protect, alphaAdminOnly, addSubject);

// PUT: Update subject by ID
router.put("/:id", protect, alphaAdminOnly, updateSubject);

// DELETE: Delete subject by ID
router.delete("/:id", protect, alphaAdminOnly, deleteSubject);

// GET: Subjects by className via query param
router.get("/", protect, getSubjectsByClass);

export default router;
