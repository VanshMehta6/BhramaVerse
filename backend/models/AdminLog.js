const mongoose = require('mongoose');
const { Schema } = mongoose;

const AdminLogSchema = new Schema({
  admin: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true, enum: ['create', 'update', 'delete', 'role-change', 'status-change', 'respond'] },
  targetType: { type: String, required: true },
  targetId: Schema.Types.ObjectId,
  summary: { type: String, maxlength: 300 },
  ip: String,
}, { timestamps: true });

AdminLogSchema.index({ createdAt: -1 });
module.exports = mongoose.model('AdminLog', AdminLogSchema);
