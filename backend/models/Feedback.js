const mongoose = require('mongoose');
const { Schema } = mongoose;

const FeedbackSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, trim: true, maxlength: 80 },
  email: { type: String, trim: true, lowercase: true, maxlength: 120 },
  type: { type: String, required: true, enum: ['suggestion', 'bug', 'content-correction', 'praise', 'question', 'other'] },
  rating: { type: Number, min: 1, max: 5 },
  message: { type: String, required: true, trim: true, minlength: 5, maxlength: 2000 },
  page: { type: String, maxlength: 200 },
  status: { type: String, enum: ['open', 'in-review', 'resolved'], default: 'open' },
  adminResponse: { type: String, maxlength: 2000 },
  respondedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  respondedAt: Date,
}, { timestamps: true });

FeedbackSchema.index({ status: 1, createdAt: -1 });
module.exports = mongoose.model('Feedback', FeedbackSchema);
