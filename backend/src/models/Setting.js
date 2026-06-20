const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
  activeTemplate: { type: String, default: 'pinduoduo' },
  templateTitle: { type: String, default: '五代付商城' },
  orderExpireMinutes: { type: Number, default: 30 },
  paySuccessRedirectUrl: { type: String, default: '' },
  autoReceiveDays: { type: Number, default: 7 },
  shareCardTitle: { type: String, default: '' },
  shareCardIcon: { type: String, default: '' },
  customTexts: {
    orderPageButton: { type: String, default: '立即下单' },
    orderStatusLabel: {
      pending: { type: String, default: '待代付' },
      paid: { type: String, default: '已代付' },
      shipped: { type: String, default: '配送中' },
      received: { type: String, default: '已收货' },
      completed: { type: String, default: '已完成' },
      cancelled: { type: String, default: '已取消' },
      expired: { type: String, default: '已过期' },
    },
    tips: {
      paySuccess: { type: String, default: '支付成功' },
      orderShare: { type: String, default: '分享订单给代付方' },
    },
  },
  qrcodePayImage: { type: String, default: '' },
}, { timestamps: true });

const Setting = mongoose.model('Setting', settingSchema);
module.exports = Setting;
