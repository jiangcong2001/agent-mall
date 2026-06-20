const Order = require('../models/Order');
const Payment = require('../models/Payment');
const PaymentFactory = require('../adapters/PaymentFactory');
const { paginate } = require('../utils/helpers');

exports.getPendingOrders = async (req, res) => {
  try {
    const { page = 1, pageSize = 20 } = req.query;
    const total = await Order.countDocuments({ status: 'pending' });
    const orders = await paginate(
      Order.find({ status: 'pending' }).populate('userId', 'nickName avatarUrl').sort({ createdAt: -1 }),
      page, pageSize
    );
    res.json({ code: 0, data: { orders, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.agentPay = async (req, res) => {
  try {
    const { orderId, channel } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ code: 404, msg: '订单不存在' });
    if (order.status !== 'pending') {
      return res.status(400).json({ code: 400, msg: '订单状态已变更，请刷新' });
    }

    const updated = await Order.findOneAndUpdate(
      { _id: orderId, version: order.version },
      { $inc: { version: 1 } },
      { new: true }
    );
    if (!updated) {
      return res.status(409).json({ code: 409, msg: '订单已被其他代付方处理，请刷新' });
    }

    const payment = await Payment.create({
      orderId: order._id,
      orderNo: order.orderNo,
      amount: order.totalAmount,
      payerId: req.user._id,
      payType: 'agent_pay',
      channel,
      status: channel === 'qrcode' ? 'reviewing' : 'pending',
    });

    if (channel === 'qrcode') {
      return res.json({ code: 0, data: { payment, payUrl: '/pay/qrcode', method: 'qrcode' } });
    }

    const adapter = PaymentFactory.create(channel);
    const payResult = await adapter.pay({
      orderNo: order.orderNo,
      amount: order.totalAmount,
      description: order.items.map(i => i.name).join(','),
      openid: req.user.openid,
    });

    payment.prepayId = payResult.prepayId;
    await payment.save();

    res.json({ code: 0, data: { payment, payParams: payResult.payParams, payUrl: payResult.payUrl } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.getAgentRecords = async (req, res) => {
  try {
    const { repaid, page = 1, pageSize = 20 } = req.query;
    let statusFilter = ['paid', 'shipped', 'received', 'completed'];
    if (repaid === 'yes') statusFilter = ['completed'];
    if (repaid === 'no') statusFilter = ['paid', 'shipped', 'received'];

    const total = await Order.countDocuments({ agentId: req.user._id, status: { $in: statusFilter } });
    const orders = await paginate(
      Order.find({ agentId: req.user._id, status: { $in: statusFilter } })
        .populate('userId', 'nickName avatarUrl')
        .sort({ paidAt: -1 }),
      page, pageSize
    );
    res.json({ code: 0, data: { orders, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.uploadVoucher = async (req, res) => {
  try {
    const { orderId } = req.body;
    const file = req.file;
    if (!file) return res.status(400).json({ code: 400, msg: '请上传支付凭证' });

    const payment = await Payment.findOne({ orderId, payType: 'agent_pay', channel: 'qrcode' });
    if (!payment) return res.status(404).json({ code: 404, msg: '支付记录不存在' });

    payment.voucherImage = `/uploads/${file.filename}`;
    payment.voucherReviewStatus = 'pending';
    await payment.save();

    res.json({ code: 0, data: { payment } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};
