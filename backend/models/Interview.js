const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  question: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: String }, // Provided by AI
  userAnswer: { type: String } // Stored upon submission
});

const interviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String },
  role: { type: String },
  questions: [questionSchema],
  score: { type: Number },
  totalQuestions: { type: Number },
  overallFeedback: { type: String },
  sentimentScore: { type: Number }, // Out of 100
  status: { type: String, enum: ['generated', 'completed'], default: 'generated' }
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);
