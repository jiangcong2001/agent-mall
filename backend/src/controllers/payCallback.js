const Order = require('../models/Order');
const Payment = require('../models/Payment');
const PaymentFactory = require('../adapters/PaymentFactory');
const WechatPayAdapter = require('../adapters/wechat');

exports.wechatCallback = async (req, res) => {
  try {
    const adapter = new WechatPayAdapter();
    if (!adapter.verifyCallback(req.body)) {
      return res.status(400).send('FAIL');
    }
    await processPaymentCallback(req.body, adapter.getChannelName());
    res.send('SUCCESS');
  } catch (err) {
    console.error('微信回调异常:', err);
    res.status(500).send('FAIL');
  }
};

exports.alipayCallback = async (req, res) => {
  try {
    await processPaymentCallback(req.body, 'alipay');
    res.send('success');
  } catch (err) {
    console.error('支付宝回调异常:', err);
    res.status(500).send('fail');
  }
};

exports.yipayCallback = async (req, res) => {
  try {
    const adapter = PaymentFactory.create('yipay');
    if (!adapter.verifyCallback(req.query)) {
      return res.status(400).send('fail');
    }
    await processPaymentCallback(req.query, 'yipay');
    res.send('success');
  } catch (err) {
    console.error('易支付回调异常:', err);
    res.status(500).send('fail');
  }
};

exports.mapayCallback = async (req, res) => {
  try {
    const adapter = PaymentFactory.create('mapay');
    if (!adapter.verifyCallback(req.query)) {
      return res.status(400).send('fail');
    }
    await processPaymentCallback(req.query, 'mapay');
    res.send('success');
  } catch (err) {
    console.error('码支付回调异常:', err);
    res.status(500).send('fail');
  }
};

async function processPaymentCallback(data, channel) {
  const { out_trade_no, trade_no, transaction_id } = data;
  const orderNo = out_trade_no || data.out_trade_no;
  const txId = trade_no || transaction_id || data.trade_no || `tx_${Date.now()}`;

  const existing = await Payment.findOne({ transactionId: txId });
  if (existing && existing.status === 'success') return;

  const payment = await Payment.findOne({ orderNo, status: 'pending' });
  if (!payment) return;

  payment.status = 'success';
  payment.transactionId = txId;
  await payment.save();

  const order = await Order.findOne({ orderNo });
  if (!order) return;

  if (payment.payType === 'agent_pay') {
    order.status = 'paid';
    order.agentId = payment.payerId;
    order.payChannel = channel;
    order.paidAt = new Date();
  } else if (payment.payType === 'user_repay') {
    order.status = 'completed';
    order.repaidAt = new Date();
  }
  await order.save();
}
