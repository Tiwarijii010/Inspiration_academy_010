import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  className: { 
    type: String, 
    required: true, 
    enum: ["8th", "9th", "10th", "11th", "12th"], // only allow these values
  }
});

const Subject = mongoose.model("Subject", subjectSchema);
export default Subject;
