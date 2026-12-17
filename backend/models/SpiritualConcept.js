const mongoose = require('mongoose');
const { Schema } = mongoose;

const SpiritualConceptSchema = new Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true, unique: true, trim: true },
  sanskritName: String,
  devanagari: String,
  category: {
    type: String, required: true,
    enum: ['scripture', 'core-concept', 'philosophy', 'practice'],
  },
  simpleExplanation: { type: String, required: true, maxlength: 600 },
  detailedExplanation: { type: String, required: true },
  interpretations: [{ school: String, summary: String }], // different traditions read these ideas differently
  textualReferences: [{ work: String, locator: String, note: String }], // paraphrased notes; no verbatim verses
  relatedConcepts: [{ type: Schema.Types.ObjectId, ref: 'SpiritualConcept' }],
  sources: [{ type: Schema.Types.ObjectId, ref: 'KnowledgeSource' }],
  order: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

SpiritualConceptSchema.index({ category: 1, order: 1 });
SpiritualConceptSchema.index({ name: 'text', sanskritName: 'text', simpleExplanation: 'text' });
SpiritualConceptSchema.plugin(require('./plugins/archivable'));
module.exports = mongoose.model('SpiritualConcept', SpiritualConceptSchema);
