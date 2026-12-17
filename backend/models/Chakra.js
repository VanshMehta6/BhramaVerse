const mongoose = require('mongoose');
const { Schema } = mongoose;

const ChakraSchema = new Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  number: { type: Number, required: true, unique: true, min: 1, max: 7 },
  sanskritName: { type: String, required: true, trim: true },
  englishName: { type: String, required: true, trim: true },
  symbolism: String,
  element: String,
  color: String, // modern popular colour scheme
  colorCode: { type: String, match: [/^#[0-9a-fA-F]{6}$/, 'colorCode must be a hex colour like #FF0000'] },
  colorNote: String, // classical texts differ from the modern rainbow scheme
  location: String,
  mantra: String,
  description: { type: String, required: true },
  interpretation: String,
  practices: [{ title: String, description: String }],
  relatedConcepts: [{ type: Schema.Types.ObjectId, ref: 'SpiritualConcept' }],
  sources: [{ type: Schema.Types.ObjectId, ref: 'KnowledgeSource' }],
  disclaimer: { type: String, default: 'Traditional spiritual teaching; not an established anatomical or medical structure.' },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

ChakraSchema.index({ sanskritName: 'text', englishName: 'text', description: 'text' });
ChakraSchema.plugin(require('./plugins/archivable'));
module.exports = mongoose.model('Chakra', ChakraSchema);
