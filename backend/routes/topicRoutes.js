import express from "express";
import { addTopic, getTopicsByChapter, updateTopic, deleteTopic } from "../controllers/topicController.js";
import protect from "../middlewares/authMiddleware.js";
import alphaAdminOnly from "../middlewares/alphaadminMiddleware.js";

const router = express.Router();

// POST: Only alphaadmins can add topics
router.post("/", protect, alphaAdminOnly, addTopic);
router.put("/:id", protect, alphaAdminOnly, updateTopic);
router.delete("/:id", protect, alphaAdminOnly, deleteTopic);

// GET: Get topics by chapterId (query param)
router.get("/", getTopicsByChapter);

export default router;
