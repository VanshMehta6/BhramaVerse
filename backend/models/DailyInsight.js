const mongoose = require('mongoose');
const { Schema } = mongoose;

const DailyInsightSchema = new Schema({
  key: { type: String, required: true, unique: true, lowercase: true, trim: true },
  title: { type: String, required: true },
  cosmicInsight: { type: String, required: true },
  spiritualInsight: { type: String, required: true },
  reflectionPrompt: String,
  sources: [{ type: Schema.Types.ObjectId, ref: 'KnowledgeSource' }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('DailyInsight', DailyInsightSchema);
