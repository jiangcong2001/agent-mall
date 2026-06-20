const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  orderNo: { type: String, index: true },
  amount: Number,
  payerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  payType: { type: String, enum: ['agent_pay', 'user_repay'] },
  channel: { type: String, enum: ['wechat', 'alipay', 'yipay', 'mapay', 'qrcode'] },
  status: { type: String, enum: ['pending', 'success', 'failed', 'reviewing'], default: 'pending' },
  transactionId: { type: String, unique: true, sparse: true },
  prepayId: String,
  voucherImage: String,
  voucherReviewStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date,
  errorMsg: String,
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
