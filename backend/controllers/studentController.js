// controllers/studentController.js
import Question from '../models/Question.js';
import ActivityLog from '../models/ActivityLog.js';
import User from '../models/User.js';

// Get all questions by student's class
export const getClassQuestions = async (req, res) => {
  try {
    const { className } = req.user; // from auth middleware
    const questions = await Question.find({ className });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get question by ID
export const getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ message: 'Question not found' });
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Record Step Click (supports optional timeTaken)
export const recordStepClick = async (req, res) => {
  try {
    const { questionId, stepNumber, timeTaken } = req.body;
    const userId = req.user._id;

    const question = await Question.findById(questionId);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    // validate step
    const totalSteps = question.steps.length;
    const stepExists = question.steps.some((s) => s.stepNumber === stepNumber);
    if (!stepExists) return res.status(400).json({ message: 'Invalid step number' });

    // ensure we have user snapshot (batch/class)
    const student = await User.findById(userId).select('className batch');

    let log = await ActivityLog.findOne({ user: userId, question: questionId });

    if (!log) {
      log = await ActivityLog.create({
        user: userId,
        question: questionId,
        clickedSteps: [{ stepNumber, timeTaken: Number(timeTaken) || 0 }],
        isCompleted: totalSteps === 1, // single-step question
        studentClass: student?.className,
        batch: student?.batch,
        totalTimeSpent: Number(timeTaken) || 0,
      });
      return res.status(201).json({ message: 'Step recorded', log });
    }

    // already clicked this step?
    const existing = log.clickedSteps.find((s) => s.stepNumber === stepNumber);
    if (existing) {
      // update time if provided (idempotent)
      if (typeof timeTaken === 'number' && timeTaken > 0) {
        log.totalTimeSpent = (log.totalTimeSpent || 0) + timeTaken;
        existing.timeTaken = (existing.timeTaken || 0) + timeTaken;
      }
      await log.save();
      return res.status(200).json({ message: 'Step already recorded (updated time if provided)', log });
    }

    // push new step with optional time
    log.clickedSteps.push({
      stepNumber,
      timeTaken: Number(timeTaken) || 0,
    });

    // bump total time
    if (typeof timeTaken === 'number' && timeTaken > 0) {
      log.totalTimeSpent = (log.totalTimeSpent || 0) + timeTaken;
    }

    // mark completed if all steps clicked
    const clickedNumbers = new Set(log.clickedSteps.map((s) => s.stepNumber));
    log.isCompleted = clickedNumbers.size === totalSteps;

    // store snapshot (first time or if empty)
    if (!log.studentClass) log.studentClass = student?.className;
    if (!log.batch) log.batch = student?.batch;

    await log.save();
    return res.status(201).json({ message: 'Step recorded', log });
  } catch (error) {
    console.error('Step Click Error:', error);
    res.status(500).json({ message: 'Failed to record step click' });
  }
};

// 🔖 Mark / unmark a step for review
export const markStepForReview = async (req, res) => {
  try {
    const { questionId, stepNumber, marked = true } = req.body;
    const userId = req.user._id;

    const question = await Question.findById(questionId).select('_id steps');
    if (!question) return res.status(404).json({ message: 'Question not found' });

    const stepExists = question.steps.some((s) => s.stepNumber === stepNumber);
    if (!stepExists) return res.status(400).json({ message: 'Invalid step number' });

    let log = await ActivityLog.findOne({ user: userId, question: questionId });

    if (!log) {
      // if they mark review before clicking, create a log with that step present
      const student = await User.findById(userId).select('className batch');
      log = await ActivityLog.create({
        user: userId,
        question: questionId,
        clickedSteps: [{ stepNumber, markedForReview: !!marked }],
        isCompleted: false,
        studentClass: student?.className,
        batch: student?.batch,
        totalTimeSpent: 0,
      });
      return res.status(201).json({ message: 'Marked for review', log });
    }

    const step = log.clickedSteps.find((s) => s.stepNumber === stepNumber);
    if (step) {
      step.markedForReview = !!marked;
    } else {
      log.clickedSteps.push({ stepNumber, markedForReview: !!marked });
    }

    await log.save();
    return res.status(200).json({ message: 'Marked for review updated', log });
  } catch (error) {
    console.error('Mark for Review Error:', error);
    res.status(500).json({ message: 'Failed to update mark for review' });
  }
};

// ❓ Mark / unmark a step as Doubt
export const markDoubtStep = async (req, res) => {
  try {
    const { questionId, stepNumber, doubt = true } = req.body;
    const userId = req.user._id;

    const question = await Question.findById(questionId).select('_id steps');
    if (!question) return res.status(404).json({ message: 'Question not found' });

    const stepExists = question.steps.some((s) => s.stepNumber === stepNumber);
    if (!stepExists) return res.status(400).json({ message: 'Invalid step number' });

    let log = await ActivityLog.findOne({ user: userId, question: questionId });

    if (!log) {
      // if they mark doubt before clicking, create a log with that step present
      const student = await User.findById(userId).select('className batch');
      log = await ActivityLog.create({
        user: userId,
        question: questionId,
        clickedSteps: [{ stepNumber, doubtStep: !!doubt }],
        isCompleted: false,
        studentClass: student?.className,
        batch: student?.batch,
        totalTimeSpent: 0,
      });
      return res.status(201).json({ message: 'Marked as doubt', log });
    }

    const step = log.clickedSteps.find((s) => s.stepNumber === stepNumber);
    if (step) {
      step.doubtStep = !!doubt;
    } else {
      log.clickedSteps.push({ stepNumber, doubtStep: !!doubt });
    }

    await log.save();
    return res.status(200).json({ message: 'Doubt step updated', log });
  } catch (error) {
    console.error('Mark Doubt Step Error:', error);
    res.status(500).json({ message: 'Failed to update doubt step' });
  }
};

// ✅ Complete question (finalize total time)
export const completeQuestion = async (req, res) => {
  try {
    const { questionId, totalTimeSpent } = req.body;
    const userId = req.user._id;

    const question = await Question.findById(questionId).select('_id steps');
    if (!question) return res.status(404).json({ message: 'Question not found' });

    let log = await ActivityLog.findOne({ user: userId, question: questionId });
    if (!log) {
      const student = await User.findById(userId).select('className batch');
      log = new ActivityLog({
        user: userId,
        question: questionId,
        clickedSteps: [],
        studentClass: student?.className,
        batch: student?.batch,
        totalTimeSpent: 0,
      });
    }

    // ensure completion flag & total time
    log.isCompleted = true;
    if (typeof totalTimeSpent === 'number' && totalTimeSpent >= 0) {
      log.totalTimeSpent = totalTimeSpent;
    } else if (!log.totalTimeSpent) {
      log.totalTimeSpent = 0;
    }

    await log.save();
    return res.status(200).json({ message: 'Question marked completed', log });
  } catch (error) {
    console.error('Complete Question Error:', error);
    res.status(500).json({ message: 'Failed to complete question' });
  }
};

export const saveStepTime = async (req, res) => {
  try {
    const { questionId, stepTimes, totalTime } = req.body;
    const studentId = req.user._id;

    if (!questionId || !stepTimes || typeof totalTime !== 'number') {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Find or create log
    let log = await ActivityLog.findOne({ user: studentId, question: questionId });

    if (!log) {
      log = new ActivityLog({
        user: studentId,
        question: questionId,
        clickedSteps: [],
        isCompleted: false,
      });
    }

    // Update stepsClicked
    for (const [stepNumberStr, timeTaken] of Object.entries(stepTimes)) {
      const stepNumber = parseInt(stepNumberStr, 10);
      let stepEntry = log.clickedSteps.find(s => s.stepNumber === stepNumber);

      if (stepEntry) {
        stepEntry.timeTaken = (stepEntry.timeTaken || 0) + timeTaken;
      } else {
        log.clickedSteps.push({
          stepNumber,
          timeTaken,
          clickedAt: new Date(),
          markedForReview: false,
          doubtStep: false,
        });
      }
    }

    // Update total time spent
    log.totalTimeSpent = totalTime;

    // Check completion
    const question = await Question.findById(questionId);
    if (question && log.clickedSteps.length === question.steps.length) {
      log.isCompleted = true;
    }

    await log.save();
    res.status(200).json({ message: 'Step times saved successfully', log });
  } catch (err) {
    console.error('❌ Error saving step times:', err);
    res.status(500).json({ error: 'Server error' });
  }
};
