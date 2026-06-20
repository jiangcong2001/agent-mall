const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '..', 'backend', '.env') });

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agent-mall';

const cron = require('node-cron');
const Order = require('../backend/src/models/Order');
const Product = require('../backend/src/models/Product');
const Payment = require('../backend/src/models/Payment');
const PaymentFactory = require('../backend/src/adapters/PaymentFactory');

async function connect() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('[Cron] MongoDB connected');
  } catch (err) {
    console.error('[Cron] MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

async function expireOrders() {
  try {
    const expired = await Order.find({ status: 'pending', expireAt: { $lt: new Date() } });
    for (const order of expired) {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
      }
      order.status = 'expired';
      await order.save();
    }
    if (expired.length) console.log(`[Cron] Expired ${expired.length} orders`);
  } catch (err) {
    console.error('[Cron] expireOrders error:', err.message);
  }
}

async function syncPayments() {
  try {
    const pendingPayments = await Payment.find({ status: 'pending', channel: { $in: ['yipay', 'mapay'] } });
    for (const pmt of pendingPayments) {
      try {
        const adapter = PaymentFactory.create(pmt.channel);
        const result = await adapter.queryStatus(pmt.orderNo);
        if (result.status === 'SUCCESS') {
          pmt.status = 'success';
          pmt.transactionId = result.transactionId;
          await pmt.save();

          const order = await Order.findById(pmt.orderId);
          if (order) {
            order.status = pmt.payType === 'agent_pay' ? 'paid' : 'completed';
            if (pmt.payType === 'agent_pay') order.paidAt = new Date();
            if (pmt.payType === 'user_repay') order.repaidAt = new Date();
            await order.save();
          }
        }
      } catch (e) {
        console.error(`[Cron] syncPayment ${pmt.orderNo} error:`, e.message);
      }
    }
  } catch (err) {
    console.error('[Cron] syncPayments error:', err.message);
  }
}

async function autoReceive() {
  try {
    const Setting = require('../backend/src/models/Setting');
    const settings = await Setting.findOne();
    const days = settings ? settings.autoReceiveDays : 7;
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const orders = await Order.find({ status: 'shipped', shippedAt: { $lt: cutoff } });
    for (const order of orders) {
      order.status = 'received';
      order.receivedAt = new Date();
      await order.save();
    }
    if (orders.length) console.log(`[Cron] Auto-received ${orders.length} orders`);
  } catch (err) {
    console.error('[Cron] autoReceive error:', err.message);
  }
}

async function main() {
  await connect();
  console.log('[Cron] Scheduler started');

  cron.schedule('* * * * *', expireOrders);
  cron.schedule('*/5 * * * *', syncPayments);
  cron.schedule('0 2 * * *', autoReceive);
}

main();
