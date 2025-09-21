import Topic from "../models/Topic.js";

// Centralized server error handler
const handleServerError = (res, error) => {
  console.error(error);
  return res.status(500).json({ success: false, message: "Server error" });
};

// Add Topic (AlphaAdmin only)
export const addTopic = async (req, res) => {
  try {
    const { name, chapterId } = req.body;

    if (!name || !chapterId) {
      return res.status(400).json({ success: false, message: "Name and chapterId are required" });
    }

    // Prevent duplicate topic for the same chapter
    const exists = await Topic.findOne({ name, chapterId }).lean();
    if (exists) {
      return res.status(400).json({ success: false, message: "Topic already exists for this chapter" });
    }

    const topic = await Topic.create({ name, chapterId });
    return res.status(201).json({ success: true, data: topic });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// Get Topics by chapterId (anyone)
export const getTopicsByChapter = async (req, res) => {
  try {
    const { chapterId } = req.query;

    if (!chapterId) {
      return res.status(400).json({ success: false, message: "chapterId query parameter is required" });
    }

    const topics = await Topic.find({ chapterId }).lean();
    return res.json({ success: true, data: topics });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// Update Topic (AlphaAdmin only)
export const updateTopic = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, chapterId } = req.body;

    if (!name && !chapterId) {
      return res.status(400).json({ success: false, message: "At least one field is required to update" });
    }

    // Prevent duplicate topic name under the same chapter
    if (name && chapterId) {
      const exists = await Topic.findOne({ name, chapterId, _id: { $ne: id } }).lean();
      if (exists) {
        return res.status(400).json({ success: false, message: "Topic already exists for this chapter" });
      }
    }

    const updatedTopic = await Topic.findByIdAndUpdate(
      id,
      { $set: { name, chapterId } },
      { new: true, runValidators: true }
    );

    if (!updatedTopic) {
      return res.status(404).json({ success: false, message: "Topic not found" });
    }

    return res.json({ success: true, data: updatedTopic });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// Delete Topic (AlphaAdmin only)
export const deleteTopic = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedTopic = await Topic.findByIdAndDelete(id);

    if (!deletedTopic) {
      return res.status(404).json({ success: false, message: "Topic not found" });
    }

    return res.json({ success: true, message: "Topic deleted successfully" });
  } catch (error) {
    return handleServerError(res, error);
  }
};
