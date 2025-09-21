import express from "express";
// import { getSubjectsByClass } from "../controllers/subjectController.js";
import protect from "../middlewares/authMiddleware.js";
import alphaAdminOnly from "../middlewares/alphaadminMiddleware.js";
import { addChapter, getChaptersBySubject, updateChapter, deleteChapter } from "../controllers/chapterController.js";

const router = express.Router();

// POST: Only alphaadmins can add subjects
router.post("/", protect, alphaAdminOnly, addChapter);
router.put("/:id", protect, alphaAdminOnly, updateChapter);
router.delete("/:id", protect, alphaAdminOnly, deleteChapter);
// GET: Subjects by className via query param (e.g., /alphaadmin/subjects?className=10th)
router.get("/", getChaptersBySubject);
// console.log("getChaptersBySubject");

export default router;
