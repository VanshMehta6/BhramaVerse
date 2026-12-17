const mongoose = require('mongoose');
const { Schema } = mongoose;

const CosmicPhenomenaSchema = new Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true, unique: true, trim: true },
  category: {
    type: String, required: true,
    enum: ['compact-objects', 'spacetime', 'structure', 'stellar', 'dark-universe', 'speculative', 'cosmology'],
  },
  // Distinguishes what is observed, what is a well-tested model, and what is conjecture.
  epistemicStatus: { type: String, required: true, enum: ['established', 'theoretical', 'speculative'] },
  overview: { type: String, required: true },
  scientificExplanation: String,
  howItWorks: String,
  discoveries: [{ year: Number, title: String, detail: String }],
  evidence: [String],
  currentUnderstanding: String,
  unansweredQuestions: [String],
  relatedConcepts: [{ type: Schema.Types.ObjectId, ref: 'CosmicPhenomena' }],
  sources: [{ type: Schema.Types.ObjectId, ref: 'KnowledgeSource' }],
  order: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

CosmicPhenomenaSchema.index({ category: 1, order: 1 });
CosmicPhenomenaSchema.index({ name: 'text', overview: 'text' });
CosmicPhenomenaSchema.plugin(require('./plugins/archivable'));
module.exports = mongoose.model('CosmicPhenomena', CosmicPhenomenaSchema);
