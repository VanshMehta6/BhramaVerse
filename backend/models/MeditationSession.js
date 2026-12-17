const mongoose = require('mongoose');
const { Schema } = mongoose;

const MeditationSessionSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  technique: { type: Schema.Types.ObjectId, ref: 'MeditationTechnique' },
  plannedSeconds: { type: Number, min: 10, max: 3 * 3600 },
  durationSeconds: { type: Number, required: true, min: 10, max: 3 * 3600 },
  completed: { type: Boolean, default: true },
}, { timestamps: true });

MeditationSessionSchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model('MeditationSession', MeditationSessionSchema);
