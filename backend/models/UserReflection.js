const mongoose = require('mongoose');
const { Schema } = mongoose;

const EMOTIONS = ['peaceful', 'anxious', 'energetic', 'tired', 'confused', 'inspired', 'grateful', 'sad', 'angry', 'fearful', 'joyful', 'loving', 'curious'];

const UserReflectionSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, trim: true, maxlength: 120, default: '' },
  reflection: { type: String, required: [true, 'Reflection text is required'], trim: true, maxlength: 5000 },
  emotion: { type: String, enum: EMOTIONS },
  tags: { type: [{ type: String, trim: true, lowercase: true, maxlength: 30 }], validate: [(v) => v.length <= 10, 'At most 10 tags'] },
}, { timestamps: true });

UserReflectionSchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model('UserReflection', UserReflectionSchema);
module.exports.EMOTIONS = EMOTIONS;
