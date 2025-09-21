// models/ActivityLog.js
import mongoose from 'mongoose';

const clickedStepSchema = new mongoose.Schema(
  {
    stepNumber: { type: Number, required: true },
    clickedAt: { type: Date, default: Date.now },
    // ⏱ time taken (in seconds) for this step on client side
    timeTaken: { type: Number, default: 0 },
    // 🔖 mark-for-review toggle for this step
    markedForReview: { type: Boolean, default: false },
    doubtStep: { type: Boolean, default: false },
  },
  { _id: false }
);

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
      index: true,
    },

    // Snapshot the student's class & batch at the time of attempt
    studentClass: { type: String },
    batch: { type: String },

    clickedSteps: [clickedStepSchema],

    // ✅ completion & total time for the whole question (seconds)
    isCompleted: { type: Boolean, default: false },
    totalTimeSpent: { type: Number, default: 0 },
  },
  { timestamps: true }
);

activityLogSchema.index({ user: 1, question: 1 }, { unique: true });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;
