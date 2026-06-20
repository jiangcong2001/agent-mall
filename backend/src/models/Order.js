const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  price: Number,
  image: String,
  quantity: Number,
  subtotal: Number,
});

const addressSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  detail: { type: String, required: true },
});

const shippingSchema = new mongoose.Schema({
  company: String,
  trackingNo: String,
});

const orderSchema = new mongoose.Schema({
  orderNo: { type: String, unique: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'paid', 'shipped', 'received', 'completed', 'cancelled', 'expired'],
    default: 'pending',
    index: true,
  },
  address: addressSchema,
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  agentName: String,
  payChannel: String,
  shipping: shippingSchema,
  version: { type: Number, default: 0 },
  expireAt: { type: Date, index: true },
  paidAt: Date,
  shippedAt: Date,
  receivedAt: Date,
  repaidAt: Date,
  cancelledAt: Date,
  promoCode: String,
}, { timestamps: true });

orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
