// import mongoose from 'mongoose';
// import Question from '../models/Question.js';
// import Subject from '../models/Subject.js';
// import Chapter from '../models/Chapter.js';
// import Topic from '../models/Topic.js';

// // Helper: Validate steps array format
// const validateSteps = (steps) => {
//   if (!Array.isArray(steps) || steps.length === 0) return false;
//   for (const step of steps) {
//     if (
//       typeof step.stepNumber !== 'number' ||
//       typeof step.content !== 'string' ||
//       typeof step.hint !== 'string'
//     ) {
//       return false;
//     }
//   }
//   return true;
// };

// // Utility: Convert a filter value (ID or name) to filter object for embedded structure
// const resolveFilterForEmbedded = async (Model, field, value) => {
//   if (!value) return null;

//   // If value is a valid ObjectId, match embedded id
//   if (mongoose.Types.ObjectId.isValid(value)) {
//     const exists = await Model.exists({ _id: value });
//     return exists ? { [`${field}.id`]: value } : null;
//   }

//   // Otherwise, match embedded name (case-insensitive)
//   const doc = await Model.findOne({ name: value }).select('_id name').lean();
//   return doc ? { [`${field}.id`]: doc._id.toString(), [`${field}.name`]: doc.name } : null;
// };

// // 1. Get all questions with optional filters
// export const getFilteredQuestions = async (req, res) => {
//   try {
//     const { subject, chapter, topic, className } = req.query;

//     // Build filter object
//     let filter = {};
//     const subjectFilter = await resolveFilterForEmbedded(Subject, 'subject', subject);
//     const chapterFilter = await resolveFilterForEmbedded(Chapter, 'chapter', chapter);
//     const topicFilter = await resolveFilterForEmbedded(Topic, 'topic', topic);

//     if (subjectFilter) Object.assign(filter, subjectFilter);
//     if (chapterFilter) Object.assign(filter, chapterFilter);
//     if (topicFilter) Object.assign(filter, topicFilter);
//     if (className) filter.className = className;

//     const questions = await Question.find(filter).lean();

//     // Add preview content
//     const enriched = questions.map(q => ({
//       ...q,
//       content: q.steps?.[0]?.content || '',
//       hint: q.steps?.[0]?.hint || ''
//     }));

//     res.json(enriched);
//   } catch (error) {
//     console.error('Get Filtered Questions Error:', error);
//     res.status(500).json({ message: 'Failed to fetch questions' });
//   }
// };

// // 2. Edit/Update question
// export const updateQuestion = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { title, subject, chapter, topic, className, steps } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({ message: 'Invalid question ID' });
//     }

//     const question = await Question.findById(id);
//     if (!question) {
//       return res.status(404).json({ message: 'Question not found' });
//     }

//     let updatedSubject = question.subject;
//     let updatedChapter = question.chapter;
//     let updatedTopic = question.topic;

//     if (subject && mongoose.Types.ObjectId.isValid(subject)) {
//       const subjectDoc = await Subject.findById(subject).select('name');
//       if (!subjectDoc) return res.status(400).json({ message: 'Invalid subject ID' });
//       updatedSubject = { id: subject, name: subjectDoc.name };
//     }

//     if (chapter && mongoose.Types.ObjectId.isValid(chapter)) {
//       const chapterDoc = await Chapter.findById(chapter).select('name');
//       if (!chapterDoc) return res.status(400).json({ message: 'Invalid chapter ID' });
//       updatedChapter = { id: chapter, name: chapterDoc.name };
//     }

//     if (topic && mongoose.Types.ObjectId.isValid(topic)) {
//       const topicDoc = await Topic.findById(topic).select('name');
//       if (!topicDoc) return res.status(400).json({ message: 'Invalid topic ID' });
//       updatedTopic = { id: topic, name: topicDoc.name };
//     }

//     question.title = title ?? question.title;
//     question.subject = updatedSubject;
//     question.chapter = updatedChapter;
//     question.topic = updatedTopic;
//     question.className = className ?? question.className;
//     question.steps = steps ?? question.steps;

//     await question.save();
//     res.status(200).json(question);
//   } catch (error) {
//     console.error('Update Question Error:', error);
//     res.status(500).json({ message: error.message });
//   }
// };

// // 3. Delete question
// export const deleteQuestion = async (req, res) => {
//   try {
//     const { id } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({ message: 'Invalid question ID' });
//     }

//     const deleted = await Question.findByIdAndDelete(id);
//     if (!deleted) {
//       return res.status(404).json({ message: 'Question not found' });
//     }

//     res.status(200).json({ message: 'Question deleted successfully' });
//   } catch (error) {
//     console.error('Delete Question Error:', error);
//     res.status(500).json({ message: error.message });
//   }
// };
import mongoose from 'mongoose';
import Question from '../models/Question.js';
import Subject from '../models/Subject.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';

// Helper: Validate steps array format
const validateSteps = (steps) => {
  if (!Array.isArray(steps) || steps.length === 0) return false;
  for (const step of steps) {
    if (
      typeof step.stepNumber !== 'number' ||
      typeof step.content !== 'string' ||
      typeof step.hint !== 'string'
    ) {
      return false;
    }
  }
  return true;
};

// Utility: Convert a filter value (ID or name) to filter object for embedded structure
const resolveFilterForEmbedded = async (Model, field, value) => {
  if (!value) return null;

  // If value is a valid ObjectId, match embedded id
  if (mongoose.Types.ObjectId.isValid(value)) {
    const exists = await Model.exists({ _id: value });
    return exists ? { [`${field}.id`]: value } : null;
  }

  // Otherwise, match embedded name (case-insensitive)
  const doc = await Model.findOne({ name: value }).select('_id name').lean();
  return doc ? { [`${field}.id`]: doc._id.toString(), [`${field}.name`]: doc.name } : null;
};

// Utility: Convert value (ID or name) to { id, name } object
const resolveEmbeddedValue = async (Model, value) => {
  if (!value) return null;

  if (mongoose.Types.ObjectId.isValid(value)) {
    const doc = await Model.findById(value).select('_id name').lean();
    return doc ? { id: doc._id.toString(), name: doc.name } : null;
  }

  // Otherwise, treat it as a name
  const doc = await Model.findOne({ name: value }).select('_id name').lean();
  return doc ? { id: doc._id.toString(), name: doc.name } : null;
};

// 1. Get all questions with optional filters
export const getFilteredQuestions = async (req, res) => {
  try {
    const { subject, chapter, topic, className } = req.query;

    // Build filter object
    let filter = {};
    const subjectFilter = await resolveFilterForEmbedded(Subject, 'subject', subject);
    const chapterFilter = await resolveFilterForEmbedded(Chapter, 'chapter', chapter);
    const topicFilter = await resolveFilterForEmbedded(Topic, 'topic', topic);

    if (subjectFilter) Object.assign(filter, subjectFilter);
    if (chapterFilter) Object.assign(filter, chapterFilter);
    if (topicFilter) Object.assign(filter, topicFilter);
    if (className) filter.className = className;

    const questions = await Question.find(filter).lean();

    // Add preview content
    const enriched = questions.map(q => ({
      ...q,
      content: q.steps?.[0]?.content || '',
      hint: q.steps?.[0]?.hint || ''
    }));

    res.json(enriched);
  } catch (error) {
    console.error('Get Filtered Questions Error:', error);
    res.status(500).json({ message: 'Failed to fetch questions' });
  }
};

// 2. Edit/Update question (accepts ID or name)
export const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subject, chapter, topic, className, steps } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid question ID' });
    }

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Resolve subject/chapter/topic to embedded { id, name } objects
    const updatedSubject = subject
      ? await resolveEmbeddedValue(Subject, subject)
      : question.subject;

    const updatedChapter = chapter
      ? await resolveEmbeddedValue(Chapter, chapter)
      : question.chapter;

    const updatedTopic = topic
      ? await resolveEmbeddedValue(Topic, topic)
      : question.topic;

    // Apply updates
    question.title = title ?? question.title;
    question.subject = updatedSubject;
    question.chapter = updatedChapter;
    question.topic = updatedTopic;
    question.className = className ?? question.className;
    question.steps = steps ?? question.steps;

    await question.save();
    res.status(200).json(question);
  } catch (error) {
    console.error('Update Question Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// 3. Delete question
export const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid question ID' });
    }

    const deleted = await Question.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.status(200).json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete Question Error:', error);
    res.status(500).json({ message: error.message });
  }
};
