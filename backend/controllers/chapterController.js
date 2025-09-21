import Chapter from "../models/Chapter.js";

// Centralized server error handler
const handleServerError = (res, error) => {
  console.error(error);
  return res.status(500).json({ success: false, message: "Server error" });
};

// Add Chapter (AlphaAdmin only)
export const addChapter = async (req, res) => {
  try {
    const { name, subjectId } = req.body;

    if (!name || !subjectId) {
      return res.status(400).json({ success: false, message: "name and subjectId are required" });
    }

    const newChapter = await Chapter.create({ name, subjectId });

    return res.status(201).json({ success: true, data: newChapter });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// Get Chapters by subjectId (anyone)
export const getChaptersBySubject = async (req, res) => {
  try {
    const { subjectId } = req.query;

    if (!subjectId) {
      return res.status(400).json({ success: false, message: "subjectId query parameter is required" });
    }

    const chapters = await Chapter.find({ subjectId }).lean();

    return res.json({ success: true, data: chapters });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// Update Chapter (AlphaAdmin only)
export const updateChapter = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, subjectId } = req.body;

    if (!name && !subjectId) {
      return res.status(400).json({ success: false, message: "At least one field is required to update" });
    }

    const updatedChapter = await Chapter.findByIdAndUpdate(
      id,
      { $set: { name, subjectId } },
      { new: true, runValidators: true }
    );

    if (!updatedChapter) {
      return res.status(404).json({ success: false, message: "Chapter not found" });
    }

    return res.json({ success: true, data: updatedChapter });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// Delete Chapter (AlphaAdmin only)
export const deleteChapter = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedChapter = await Chapter.findByIdAndDelete(id);

    if (!deletedChapter) {
      return res.status(404).json({ success: false, message: "Chapter not found" });
    }

    return res.json({ success: true, message: "Chapter deleted successfully" });
  } catch (error) {
    return handleServerError(res, error);
  }
};
