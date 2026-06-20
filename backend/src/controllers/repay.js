const Order = require('../models/Order');
const Payment = require('../models/Payment');
const PaymentFactory = require('../adapters/PaymentFactory');

exports.userRepay = async (req, res) => {
  try {
    const { orderId, channel } = req.body;
    const order = await Order.findOne({ _id: orderId, userId: req.user._id });
    if (!order) return res.status(404).json({ code: 404, msg: '订单不存在' });
    if (order.status !== 'received') {
      return res.status(400).json({ code: 400, msg: '请先确认收货后再还款' });
    }

    const payment = await Payment.create({
      orderId: order._id,
      orderNo: order.orderNo,
      amount: order.totalAmount,
      payerId: req.user._id,
      payType: 'user_repay',
      channel,
      status: channel === 'qrcode' ? 'reviewing' : 'pending',
    });

    if (channel === 'qrcode') {
      return res.json({ code: 0, data: { payment, payUrl: '/pay/qrcode', method: 'qrcode' } });
    }

    const adapter = PaymentFactory.create(channel);
    const payResult = await adapter.pay({
      orderNo: `${order.orderNo}_REPAY`,
      amount: order.totalAmount,
      description: `还款-${order.orderNo}`,
      openid: req.user.openid,
    });

    payment.prepayId = payResult.prepayId;
    await payment.save();

    res.json({ code: 0, data: { payment, payParams: payResult.payParams, payUrl: payResult.payUrl } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.uploadRepayVoucher = async (req, res) => {
  try {
    const { orderId } = req.body;
    const file = req.file;
    if (!file) return res.status(400).json({ code: 400, msg: '请上传支付凭证' });

    const payment = await Payment.findOne({ orderId, payType: 'user_repay', channel: 'qrcode' });
    if (!payment) return res.status(404).json({ code: 404, msg: '支付记录不存在' });

    payment.voucherImage = `/uploads/${file.filename}`;
    payment.voucherReviewStatus = 'pending';
    await payment.save();

    res.json({ code: 0, data: { payment } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};
