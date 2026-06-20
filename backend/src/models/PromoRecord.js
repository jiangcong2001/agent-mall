const mongoose = require('mongoose');

const promoRecordSchema = new mongoose.Schema({
  promoCode: { type: String, index: true },
  visitorIp: String,
  userAgent: String,
  converted: { type: Boolean, default: false },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
}, { timestamps: true });

module.exports = mongoose.model('PromoRecord', promoRecordSchema);
