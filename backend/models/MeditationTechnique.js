const mongoose = require('mongoose');
const { Schema } = mongoose;

const MeditationTechniqueSchema = new Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true, unique: true, trim: true },
  sanskritName: String,
  type: { type: String, required: true, enum: ['breath', 'mantra', 'mindfulness', 'concentration', 'inquiry', 'visualization', 'relaxation'] },
  traditionalBackground: { type: String, required: true },
  description: { type: String, required: true },
  steps: { type: [String], validate: [(v) => v.length > 0, 'At least one step is required'] },
  recommendedMinutes: { type: Number, min: 1, max: 180, default: 10 },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  precautions: [String],
  sources: [{ type: Schema.Types.ObjectId, ref: 'KnowledgeSource' }],
  order: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

MeditationTechniqueSchema.index({ name: 'text', description: 'text' });
MeditationTechniqueSchema.plugin(require('./plugins/archivable'));
module.exports = mongoose.model('MeditationTechnique', MeditationTechniqueSchema);
