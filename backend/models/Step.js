import mongoose from 'mongoose';

const stepSchema = new mongoose.Schema({
  stepNumber: {
    type: Number,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  hint: {
    type: String,
    required: true,
  },
  // Add step image
  stepImage: {
    url: { type: String },
    public_id: { type: String },
    success: { type: Boolean, default: false },
  },
});

export default stepSchema;
