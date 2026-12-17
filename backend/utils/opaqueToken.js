const crypto = require('crypto');

// Tokens sent to users are high-entropy random values. Only SHA-256 digests are stored.
exports.createOpaqueToken = () => crypto.randomBytes(32).toString('hex');
exports.hashOpaqueToken = (token) => crypto.createHash('sha256').update(String(token || '')).digest('hex');
