import Subject from "../models/Subject.js";

// Helper for sending consistent error responses
const handleServerError = (res, error) => {
  console.error(error);
  // Handle duplicate key error (e.g., unique constraints)
  if (error.code === 11000) {
    return res.status(400).json({ success: false, message: "Subject already exists" });
  }
  return res.status(500).json({ success: false, message: "Server error" });
};

// Add a subject
export const addSubject = async (req, res) => {
  try {
    let { name, className } = req.body;

    if (!name || !className) {
      return res.status(400).json({ success: false, message: "Name and className are required" });
    }

    // Trim whitespace
    name = name.trim();
    className = className.trim();

    const newSubject = await Subject.create({ name, className });
    return res.status(201).json({ success: true, data: newSubject });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// Get subjects by className
export const getSubjectsByClass = async (req, res) => {
  try {
    const { className } = req.query;

    if (!className) {
      return res.status(400).json({ success: false, message: "className query param is required" });
    }

    const subjects = await Subject.find({ className: className.trim() }).lean();
    return res.json({ success: true, data: subjects });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// Update a subject
export const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, className } = req.body;

    if (!name && !className) {
      return res.status(400).json({ success: false, message: "At least one field is required to update" });
    }

    const updateData = {};
    if (name) updateData.name = name.trim();
    if (className) updateData.className = className.trim();

    const updatedSubject = await Subject.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedSubject) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    return res.json({ success: true, data: updatedSubject });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// Delete a subject
export const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedSubject = await Subject.findByIdAndDelete(id);

    if (!deletedSubject) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    return res.json({ success: true, message: "Subject deleted successfully" });
  } catch (error) {
    return handleServerError(res, error);
  }
};
