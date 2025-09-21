// controllers/analyticsController.js
import mongoose from 'mongoose';
import ActivityLog from '../models/ActivityLog.js';

// =================== STUDENT ANALYTICS ===================

// Summary: list of students with aggregated activity
export const getStudentAnalytics = async (req, res) => {
  try {
    const { name, email, studentClass, batch } = req.query;

    const pipeline = [
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },

      {
        $match: {
          ...(name ? { 'user.name': { $regex: name, $options: 'i' } } : {}),
          ...(email ? { 'user.email': { $regex: email, $options: 'i' } } : {}),
          ...(studentClass ? { studentClass } : {}),
          ...(batch ? { batch } : {})
        }
      },

      {
        $group: {
          _id: '$user._id',
          name: { $first: '$user.name' },
          email: { $first: '$user.email' },
          studentClass: { $first: '$studentClass' },
          batch: { $first: '$batch' },
          totalQuestionsAttempted: { $sum: 1 },
          totalCompleted: { $sum: { $cond: ['$isCompleted', 1, 0] } },
          questionsWithDoubts: {
            $sum: {
              $cond: [
                { $gt: [
                  { $size: { 
                    $filter: { input: '$clickedSteps', as: 's', cond: { $eq: ['$$s.doubtStep', true] } } 
                  } }, 0 ] },
                1,
                0
              ]
            }
          },
          totalTimeSpent: {
            $sum: {
              $sum: '$clickedSteps.timeTaken'
            }
          }
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          email: 1,
          studentClass: 1,
          batch: 1,
          totalQuestionsAttempted: 1,
          totalCompleted: 1,
          questionsWithDoubts: 1,
          avgTimePerQuestion: {
            $cond: [
              { $gt: ['$totalQuestionsAttempted', 0] },
              { $divide: ['$totalTimeSpent', '$totalQuestionsAttempted'] },
              0
            ]
          }
        }
      },
      { $sort: { name: 1 } }
    ];

    const results = await ActivityLog.aggregate(pipeline);
    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Error fetching student analytics:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getStudentDetailAnalytics = async (req, res) => {
  try {
    const { studentId } = req.params;

    // Aggregate logs per question for this student
    const logs = await ActivityLog.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(studentId) } },
      {
        $group: {
          _id: '$question',
          isCompleted: { $max: '$isCompleted' },
          clickedSteps: { $push: '$clickedSteps' },
          questionTitle: { $first: '$questionTitle' },
        }
      },
      {
        $lookup: {
          from: 'questions',
          localField: '_id',
          foreignField: '_id',
          as: 'question'
        }
      },
      { $unwind: { path: '$question', preserveNullAndEmptyArrays: true } }
    ]);

    const formatted = logs.map(log => {
      const allSteps = log.clickedSteps.flat(); // merge all step arrays for the question
      const totalTime = allSteps.reduce((acc, s) => acc + (s.timeTaken || 0), 0);
      const reviewSteps = allSteps.filter(s => s.markedForReview).map(s => s.stepNumber);
      const doubtSteps = allSteps.filter(s => s.doubtStep).map(s => s.stepNumber);

      return {
        questionId: log._id,
        questionTitle: log.question?.title || log.questionTitle || 'N/A',
        isCompleted: log.isCompleted,
        totalTime,
        steps: allSteps.map(s => ({
          stepNumber: s.stepNumber,
          markedForReview: s.markedForReview,
          doubtStep: s.doubtStep,
          timeSpent: s.timeTaken || 0,
          timestamp: s.clickedAt
        })),
        reviewSteps,
        doubtSteps
      };
    });

    res.json({ success: true, data: formatted });
  } catch (error) {
    console.error('Error fetching student detail analytics:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};


// =================== QUESTION ANALYTICS ===================

export const getQuestionAnalytics = async (req, res) => {
  try {
    const { studentClass, batch, subject } = req.query;

    const pipeline = [
      {
        $lookup: {
          from: 'questions',
          localField: 'question',
          foreignField: '_id',
          as: 'question'
        }
      },
      { $unwind: '$question' },

      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },

      {
        $match: {
          ...(studentClass ? { studentClass } : {}),
          ...(batch ? { batch } : {}),
          ...(subject ? { 'question.subject.name': subject } : {})
        }
      },

      // Group by question
      {
        $group: {
          _id: '$question._id',
          questionTitle: { $first: '$question.title' },
          subject: { $first: '$question.subject' },
          chapter: { $first: '$question.chapter' },
          topic: { $first: '$question.topic' },
          totalAttempts: { $sum: 1 },
          totalCompleted: { $sum: { $cond: ['$isCompleted', 1, 0] } },
          studentsWithDoubt: {
            $addToSet: {
              $cond: [
                { $gt: [
                  { $size: { 
                    $filter: { input: '$clickedSteps', as: 's', cond: { $eq: ['$$s.doubtStep', true] } } 
                  } }, 0 ] },
                '$user._id',
                null
              ]
            }
          },
          attemptedBy: { $addToSet: '$user._id' },
          totalTime: { $sum: { $sum: '$clickedSteps.timeTaken' } },
          allDoubtSteps: { $push: '$clickedSteps' } // collect all clickedSteps for max doubt calculation
        }
      },

      // flatten all clickedSteps arrays
      {
        $addFields: {
          studentsAttempted: { $size: '$attemptedBy' },
          studentsCompleted: '$totalCompleted',
          studentsWithDoubts: { $size: { $setDifference: ['$studentsWithDoubt', [null]] } },
          avgTimePerStudent: {
            $cond: [
              { $gt: [{ $size: '$attemptedBy' }, 0] },
              { $divide: ['$totalTime', { $size: '$attemptedBy' }] },
              0
            ]
          },
          allStepsFlattened: { $reduce: { input: '$allDoubtSteps', initialValue: [], in: { $concatArrays: ['$$value', '$$this'] } } }
        }
      },

      // Compute maxDoubtStep (step number with highest doubts)
      {
        $addFields: {
          maxDoubtStep: {
            $let: {
              vars: {
                stepCounts: {
                  $map: {
                    input: { $setUnion: ['$allStepsFlattened.stepNumber'] },
                    as: 'stepNum',
                    in: {
                      stepNumber: '$$stepNum',
                      count: {
                        $size: {
                          $filter: {
                            input: '$allStepsFlattened',
                            as: 's',
                            cond: { $and: [ { $eq: ['$$s.stepNumber', '$$stepNum'] }, { $eq: ['$$s.doubtStep', true] } ] }
                          }
                        }
                      }
                    }
                  }
                }
              },
              in: {
                $reduce: {
                  input: '$$stepCounts',
                  initialValue: { stepNumber: null, count: -1 },
                  in: {
                    $cond: [
                      { $gt: ['$$this.count', '$$value.count'] },
                      '$$this',
                      '$$value'
                    ]
                  }
                }
              }
            }
          }
        }
      },

      // Extract just step number for frontend
      {
        $addFields: {
          maxDoubtStep: '$maxDoubtStep.stepNumber'
        }
      },

      {
        $project: {
          questionTitle: 1,
          subject: 1,
          chapter: 1,
          topic: 1,
          studentsAttempted: 1,
          studentsCompleted: 1,
          studentsWithDoubts: 1,
          avgTimePerStudent: 1,
          maxDoubtStep: 1
        }
      },

      { $sort: { questionTitle: 1 } }
    ];

    const results = await ActivityLog.aggregate(pipeline);
    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Error fetching question analytics:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Detail: dataset for graphs per question
export const getQuestionDetailAnalytics = async (req, res) => {
  try {
    const { questionId } = req.params;

    const logs = await ActivityLog.find({ question: new mongoose.Types.ObjectId(questionId) });

    if (!logs.length) return res.json({ success: true, data: null });

    let totalAttempts = 0, totalCompleted = 0, reviewSteps = [], doubtSteps = [];

    logs.forEach(log => {
      totalAttempts++;
      if (log.isCompleted) totalCompleted++;
      reviewSteps.push(...log.clickedSteps.filter(s => s.markedForReview));
      doubtSteps.push(...log.clickedSteps.filter(s => s.doubtStep));
    });

    const graphData = {
      attemptsVsCompleted: [
        { label: 'Attempts', value: totalAttempts },
        { label: 'Completed', value: totalCompleted }
      ],
      reviewVsDoubt: [
        { stepType: 'Review', count: reviewSteps.length },
        { stepType: 'Doubt', count: doubtSteps.length }
      ]
    };

    res.json({ success: true, data: graphData });
  } catch (error) {
    console.error('Error fetching question detail analytics:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
