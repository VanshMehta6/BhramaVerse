const AdminLog = require('../models/AdminLog');

module.exports = async function logAdmin(req, action, targetType, targetId, summary) {
  try {
    await AdminLog.create({ admin: req.user._id, action, targetType, targetId, summary: String(summary || '').slice(0, 300), ip: req.ip });
  } catch (e) { console.error('AdminLog write failed:', e.message); }
};
