const mongoose = require('mongoose');
const { Schema } = mongoose;

const QuizAttemptSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, default: 'mixed' },
  difficulty: { type: String, default: 'mixed' },
  answers: [{
    question: { type: Schema.Types.ObjectId, ref: 'QuizQuestion' },
    selectedIndex: Number,
    correct: Boolean,
  }],
  score: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 1 },
  percentage: { type: Number, required: true, min: 0, max: 100 },
}, { timestamps: true });

QuizAttemptSchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model('QuizAttempt', QuizAttemptSchema);
