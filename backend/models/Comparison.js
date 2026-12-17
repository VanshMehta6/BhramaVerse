const mongoose = require('mongoose');
const { Schema } = mongoose;

const ComparisonSchema = new Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  title: { type: String, required: true, trim: true },
  spiritualConcept: { type: Schema.Types.ObjectId, ref: 'SpiritualConcept', required: true },
  cosmicPhenomenon: { type: Schema.Types.ObjectId, ref: 'CosmicPhenomena', required: true },
  spiritualSummary: { type: String, required: true },
  scientificSummary: { type: String, required: true },
  symbolicSimilarities: [String],
  importantDifferences: [String],
  validityLimits: { type: String, required: true }, // where the analogy stops being valid
  // Each statement is labelled so readers can tell fact from interpretation from speculation.
  claims: [{
    statement: String,
    type: { type: String, enum: ['established-science', 'traditional-interpretation', 'symbolic-comparison', 'speculative'] },
  }],
  sources: [{ type: Schema.Types.ObjectId, ref: 'KnowledgeSource' }],
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

ComparisonSchema.index({ spiritualConcept: 1, cosmicPhenomenon: 1 }, { unique: true });
ComparisonSchema.index({ title: 'text' });
ComparisonSchema.plugin(require('./plugins/archivable'));
module.exports = mongoose.model('Comparison', ComparisonSchema);
