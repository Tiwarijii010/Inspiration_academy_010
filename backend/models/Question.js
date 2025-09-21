// import mongoose from 'mongoose';
// import stepSchema from './Step.js'; // ✅ Use schema, not model

// const questionSchema = new mongoose.Schema(
//   {
//     title: {
//       type: String,
//       required: true,
//     },
//     subject: {
//       type: String,
//       required: true,
//     },
//     chapter: {
//       type: String,
//       required: true,
//     },
//     topic: {
//       type: String,
//       required: true,
//     },
//     className: {
//       type: String,
//       enum: ['8th', '9th', '10th', '11th', '12th'],
//       required: true,
//     },
//     steps: {
//       type: [stepSchema],
//       validate: {
//         validator: function (value) {
//           return Array.isArray(value) && value.length > 0;
//         },
//         message: 'At least one step is required for a question.',
//       },
//     },
//   },
//   { timestamps: true }
// );

// const Question = mongoose.model('Question', questionSchema);
// export default Question;
import mongoose from 'mongoose';
import stepSchema from './Step.js';

const questionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    subject: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
      name: { type: String, required: true },
    },

    chapter: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', required: true },
      name: { type: String, required: true },
    },

    topic: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true },
      name: { type: String, required: true },
    },

    className: {
      type: String,
      enum: ['8th', '9th', '10th', '11th', '12th'],
      required: true,
    },

    // Include steps with stepImage
    steps: {
      type: [stepSchema],
      validate: {
        validator: function (value) {
          return Array.isArray(value) && value.length > 0;
        },
        message: 'At least one step is required for a question.',
      },
    },

    // Add title diagram
    titleDiagram: {
      url: { type: String },
      public_id: { type: String },
      success: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

const Question = mongoose.model('Question', questionSchema);
export default Question;
