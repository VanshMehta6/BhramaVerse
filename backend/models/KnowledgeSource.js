const mongoose = require('mongoose');

const KnowledgeSourceSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, lowercase: true, trim: true },
  title: { type: String, required: true, trim: true, maxlength: 300 },
  authors: { type: String, trim: true, maxlength: 300 }, // author(s), translator or institution
  category: {
    type: String, required: true,
    enum: ['scripture-translation', 'academic-book', 'journal-paper', 'institution', 'reference-work'],
  },
  publisher: String,
  year: { type: Number, min: -3000, max: 2100 },
  details: String, // journal volume/pages, edition, etc.
  // 'needs-review' until a person has checked the citation/link against the original. Never auto-set to verified.
  // Full claim-level editorial verification. Never auto-promoted by bibliographic lookup.
  verification: { type: String, enum: ['verified', 'needs-review'], default: 'needs-review' },
  // Separate status for title/author/edition/DOI metadata; this does not validate content claims.
  bibliographicVerification: { type: String, enum: ['verified', 'needs-review'], default: 'needs-review' },
  bibliographicCheckedAt: Date,
  bibliographicNotes: { type: String, maxlength: 500 },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: Date,
  verificationNotes: { type: String, maxlength: 500 }, // exact content claims and page/verse/section locators reviewed by an admin
  url: { type: String, validate: { validator: (v) => !v || /^https?:\/\//i.test(v), message: 'URL must start with http(s)://' } },
}, { timestamps: true });

KnowledgeSourceSchema.index({ title: 'text', authors: 'text' });
module.exports = mongoose.model('KnowledgeSource', KnowledgeSourceSchema);
