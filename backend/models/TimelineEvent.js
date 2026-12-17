const mongoose = require('mongoose');
const { Schema } = mongoose;

const TimelineEventSchema = new Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  order: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
  timeLabel: { type: String, required: true }, // human-readable, e.g. "~380,000 years after the Big Bang"
  yearsAgo: Number, // approximate; for ordering/scale only
  isApproximate: { type: Boolean, default: true },
  description: { type: String, required: true },
  evidence: String,
  status: { type: String, enum: ['established', 'well-supported-model', 'inferred'], default: 'established' },
  relatedPhenomena: [{ type: Schema.Types.ObjectId, ref: 'CosmicPhenomena' }],
  sources: [{ type: Schema.Types.ObjectId, ref: 'KnowledgeSource' }],
}, { timestamps: true });

module.exports = mongoose.model('TimelineEvent', TimelineEventSchema);
