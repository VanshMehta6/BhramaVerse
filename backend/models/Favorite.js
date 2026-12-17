const mongoose = require('mongoose');
const { Schema } = mongoose;

const ITEM_MODELS = {
  chakra: 'Chakra', spiritual: 'SpiritualConcept', cosmic: 'CosmicPhenomena',
  comparison: 'Comparison', meditation: 'MeditationTechnique',
};

const FavoriteSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  itemType: { type: String, required: true, enum: Object.keys(ITEM_MODELS) },
  item: { type: Schema.Types.ObjectId, required: true, refPath: 'itemModel' },
  itemModel: { type: String, required: true, enum: Object.values(ITEM_MODELS) },
}, { timestamps: true });

FavoriteSchema.index({ user: 1, itemType: 1, item: 1 }, { unique: true }); // no duplicate favourites
FavoriteSchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model('Favorite', FavoriteSchema);
module.exports.ITEM_MODELS = ITEM_MODELS;
