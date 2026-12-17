const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 50 },
  email: {
    type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Please provide a valid email'],
  },
  password: { type: String, required: [true, 'Password is required'], minlength: 8, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isActive: { type: Boolean, default: true },
  // Existing accounts remain verified by default; registration explicitly sets false.
  emailVerified: { type: Boolean, default: true },
  emailVerificationTokenHash: { type: String, select: false },
  emailVerificationExpiresAt: { type: Date, select: false },
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
  // Profile data lives on the user document (UserProfiles collection merged to avoid a 1:1 join).
  bio: { type: String, maxlength: 300, default: '' },
  interests: [{ type: String, enum: ['spiritual', 'cosmic', 'human'] }],
  preferences: {
    theme: { type: String, enum: ['cosmic', 'light', 'dark'], default: 'cosmic' },
    meditationMinutes: { type: Number, min: 1, max: 180, default: 10 },
    personalization: { type: Boolean, default: true }, // recommendations on/off
  },
  lastLoginAt: Date,
  passwordChangedAt: Date, // legacy token invalidation timestamp
  tokenVersion: { type: Number, default: 0 }, // increment to revoke every previously issued JWT
}, { timestamps: true });

UserSchema.pre('save', async function hash(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = new Date();
  next();
});

UserSchema.methods.matchPassword = function matchPassword(plain) {
  return bcrypt.compare(plain, this.password);
};

UserSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id, name: this.name, email: this.email, emailVerified: this.emailVerified, role: this.role, bio: this.bio,
    interests: this.interests, preferences: this.preferences, createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', UserSchema);
