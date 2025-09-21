import mongoose from "mongoose";

const topicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  chapterId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Chapter", 
    required: true 
  }
});

const Topic = mongoose.model("Topic", topicSchema);
export default Topic;
