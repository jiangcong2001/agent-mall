const Order = require('../models/Order');
const Product = require('../models/Product');
const Payment = require('../models/Payment');
const { paginate } = require('../utils/helpers');

exports.getOrders = async (req, res) => {
  try {
    const { status, startDate, endDate, page = 1, pageSize = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    const total = await Order.countDocuments(filter);
    const orders = await paginate(
      Order.find(filter).populate('userId', 'nickName avatarUrl').populate('agentId', 'nickName').sort({ createdAt: -1 }),
      page, pageSize
    );
    res.json({ code: 0, data: { orders, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ code: 404, msg: '订单不存在' });

    if (status === 'cancelled' || status === 'expired') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
      }
    }
    order.status = status;
    if (status === 'cancelled') order.cancelledAt = new Date();
    await order.save();
    res.json({ code: 0, data: { order } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.shipOrder = async (req, res) => {
  try {
    const { company, trackingNo } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ code: 404, msg: '订单不存在' });
    if (order.status !== 'paid') return res.status(400).json({ code: 400, msg: '仅已代付订单可发货' });

    order.shipping = { company, trackingNo };
    order.status = 'shipped';
    order.shippedAt = new Date();
    await order.save();
    res.json({ code: 0, data: { order } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.reviewVoucher = async (req, res) => {
  try {
    const { orderId, approved } = req.body;
    const payment = await Payment.findOne({ orderId, voucherReviewStatus: 'pending' });
    if (!payment) return res.status(404).json({ code: 404, msg: '无待审核的收款码支付记录' });

    payment.voucherReviewStatus = approved ? 'approved' : 'rejected';
    payment.reviewedBy = req.user._id;
    payment.reviewedAt = new Date();

    if (approved) {
      payment.status = 'success';
      const order = await Order.findById(orderId);
      order.status = payment.payType === 'agent_pay' ? 'paid' : 'completed';
      order.agentId = payment.payerId;
      order.agentName = req.user.nickName;
      order.payChannel = 'qrcode';
      if (payment.payType === 'agent_pay') order.paidAt = new Date();
      if (payment.payType === 'user_repay') order.repaidAt = new Date();
      await order.save();
    }

    await payment.save();
    res.json({ code: 0, data: { payment } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.getPaymentLogs = async (req, res) => {
  try {
    const { page = 1, pageSize = 20 } = req.query;
    const total = await Payment.countDocuments();
    const logs = await paginate(Payment.find().populate('payerId', 'nickName').sort({ createdAt: -1 }), page, pageSize);
    res.json({ code: 0, data: { logs, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};
