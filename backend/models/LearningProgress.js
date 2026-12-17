const mongoose = require('mongoose');
const { Schema } = mongoose;
const { ITEM_MODELS } = require('./Favorite');

const LearningProgressSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  itemType: { type: String, required: true, enum: Object.keys(ITEM_MODELS) },
  item: { type: Schema.Types.ObjectId, required: true, refPath: 'itemModel' },
  itemModel: { type: String, required: true, enum: Object.values(ITEM_MODELS) },
  viewCount: { type: Number, default: 1, min: 1 },
  lastViewedAt: { type: Date, default: Date.now },
}, { timestamps: true });

LearningProgressSchema.index({ user: 1, itemType: 1, item: 1 }, { unique: true });
LearningProgressSchema.index({ user: 1, lastViewedAt: -1 });
module.exports = mongoose.model('LearningProgress', LearningProgressSchema);
