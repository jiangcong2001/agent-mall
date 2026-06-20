const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  openid: { type: String, unique: true, sparse: true },
  phone: { type: String, unique: true, sparse: true },
  nickName: { type: String, default: '' },
  avatarUrl: { type: String, default: '' },
  role: { type: String, enum: ['user', 'agent', 'admin'], default: 'user' },
  status: { type: String, enum: ['active', 'disabled'], default: 'active' },
  promoCode: { type: String, unique: true, sparse: true },
  promoParentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

userSchema.index({ promoCode: 1 });
userSchema.index({ role: 1 });

module.exports = mongoose.model('User', userSchema);
