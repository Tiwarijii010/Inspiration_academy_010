import mongoose from 'mongoose';
import User from '../models/User.js';
import Question from '../models/Question.js';
import openai from '../config/gpt.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';

// ✅ Approve Student (with optional batch allocation)
// Approve a student and optionally assign batch
export const approveStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { batch } = req.body; // batch from frontend

    const student = await User.findById(id);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    student.isApproved = true;

    // assign batch if provided
    if (batch) {
      student.batch = batch;
    }

    await student.save();

    res.json({
      message: `Student approved${batch ? ` and allocated to batch ${batch}` : ''}`,
      student: {
        _id: student._id,
        name: student.name,
        email: student.email,
        role: student.role,
        className: student.className,
        batch: student.batch,
        isApproved: student.isApproved,
        confirmpassword: student.confirmpassword, // ✅ include plain text
      },
    });
  } catch (error) {
    console.error('Approve Student Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get Students (pending or all) with optional filters
export const getStudents = async (req, res) => {
  try {
    const { all, class: classFilter, batch } = req.query;

    const query = { role: 'student' };

    if (!all || all === 'false') query.isApproved = false;
    if (classFilter && classFilter !== 'All') query.className = classFilter;
    if (batch && batch !== 'All') query.batch = batch; // filter by batch

    // Include confirmpassword but exclude hashed password
    const students = await User.find(query).select('-password');
    res.json(students.map(s => ({
      _id: s._id,
      name: s.name,
      email: s.email,
      role: s.role,
      className: s.className,
      batch: s.batch,
      isApproved: s.isApproved,
      confirmpassword: s.confirmpassword, // ✅ include plain text password
    })));
  } catch (error) {
    console.error('Get Students Error:', error);
    res.status(500).json({ message: error.message });
  }
};


// Helper to validate steps structure
const validateSteps = (steps) => {
  if (!Array.isArray(steps) || steps.length === 0) return false;
  for (const step of steps) {
    if (typeof step.stepNumber !== 'number' || !step.content || !step.hint) {
      return false;
    }
  }
  return true;
};

// ✅ Manual Question Creation
export const createQuestionManual = async (req, res) => {
  try {
    const { title, subject, chapter, topic, className, steps, titleDiagram } = req.body;

    if (!title || !subject || !chapter || !topic || !className || !steps?.length) {
      return res.status(400).json({ message: 'All fields including steps are required' });
    }

    if (
      !mongoose.Types.ObjectId.isValid(subject) ||
      !mongoose.Types.ObjectId.isValid(chapter) ||
      !mongoose.Types.ObjectId.isValid(topic)
    ) {
      return res.status(400).json({ message: 'Invalid subject/chapter/topic ID' });
    }

    if (!validateSteps(steps)) {
      return res.status(400).json({ message: 'Invalid steps format' });
    }

    // Fetch names from DB
    const subjectDoc = await Subject.findById(subject).select('name');
    const chapterDoc = await Chapter.findById(chapter).select('name');
    const topicDoc = await Topic.findById(topic).select('name');

    if (!subjectDoc || !chapterDoc || !topicDoc) {
      return res.status(400).json({ message: 'Invalid subject/chapter/topic ID' });
    }

    const question = await Question.create({
      title,
      subject: { id: subject, name: subjectDoc.name },
      chapter: { id: chapter, name: chapterDoc.name },
      topic: { id: topic, name: topicDoc.name },
      className,
      steps,
      titleDiagram: titleDiagram || { url: '', public_id: '', success: false },
    });

    res.status(201).json(question);
  } catch (error) {
    console.error('Create Manual Question Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// ✅ GPT Question Creation
export const createQuestionWithGPT = async (req, res) => {
  try {
    const { title, subjectId, chapterId, topicId, className, titleDiagram } = req.body;

    if (!title || !subjectId || !chapterId || !topicId || !className) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (
      !mongoose.Types.ObjectId.isValid(subjectId) ||
      !mongoose.Types.ObjectId.isValid(chapterId) ||
      !mongoose.Types.ObjectId.isValid(topicId)
    ) {
      return res.status(400).json({ message: 'Invalid subject/chapter/topic ID' });
    }

    const subjectDoc = await Subject.findById(subjectId).select('name');
    const chapterDoc = await Chapter.findById(chapterId).select('name');
    const topicDoc = await Topic.findById(topicId).select('name');

    if (!subjectDoc || !chapterDoc || !topicDoc) {
      return res.status(400).json({ message: 'Invalid subject/chapter/topic ID' });
    }

    const prompt = `
You are an AI tutor. Break the following question into a step-by-step solution with hints.

Requirements:
1. Return ONLY a JSON array. Do NOT include any text outside the JSON.
2. Each step in the array must be an object with exactly three fields:
   - "stepNumber": (integer, starting from 1)
   - "content": (string describing what to do in this step)
   - "hint": (string giving a hint for this step)
3. Do not include any extra commas, comments, or explanation.
4. Always number steps sequentially starting from 1.
5. Keep content concise and clear.
6. If the question has only one step, return an array with one object.

Question: "${title}"
`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0,
    });

    let steps;
    try {
      steps = JSON.parse(response.choices[0].message.content);
    } catch {
      return res.status(500).json({ message: 'GPT returned invalid JSON format' });
    }

    if (!validateSteps(steps)) {
      return res.status(400).json({ message: 'GPT did not generate valid steps' });
    }

    const question = await Question.create({
      title,
      subject: { id: subjectId, name: subjectDoc.name },
      chapter: { id: chapterId, name: chapterDoc.name },
      topic: { id: topicId, name: topicDoc.name },
      className,
      steps,
      titleDiagram: titleDiagram || { url: '', public_id: '', success: false },
    });

    res.status(201).json(question);
  } catch (error) {
    console.error('GPT Question Creation Error:', error);
    res.status(500).json({ message: error.message });
  }
};
