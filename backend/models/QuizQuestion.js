const mongoose = require('mongoose');
const { Schema } = mongoose;

const QuizQuestionSchema = new Schema({
  key: { type: String, required: true, unique: true, lowercase: true, trim: true },
  question: { type: String, required: true, trim: true, maxlength: 500 },
  options: {
    type: [{ type: String, required: true, trim: true, maxlength: 300 }],
    validate: [(v) => v.length >= 2 && v.length <= 6, 'Provide between 2 and 6 options'],
  },
  correctIndex: {
    type: Number, required: true, select: false, min: 0,
    validate: { validator(v) { return !this.options || v < this.options.length; }, message: 'correctIndex must point to an option' },
  },
  explanation: { type: String, required: true },
  category: { type: String, required: true, enum: ['spiritual', 'cosmic', 'comparison'] },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  sources: [{ type: Schema.Types.ObjectId, ref: 'KnowledgeSource' }],
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

QuizQuestionSchema.index({ category: 1, difficulty: 1, isPublished: 1 });
QuizQuestionSchema.plugin(require('./plugins/archivable'));
module.exports = mongoose.model('QuizQuestion', QuizQuestionSchema);
