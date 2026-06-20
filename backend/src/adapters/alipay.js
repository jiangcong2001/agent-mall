const crypto = require('crypto');
const BaseAdapter = require('./BaseAdapter');
const config = require('../config');

class AlipayAdapter extends BaseAdapter {
  getChannelName() { return 'alipay'; }

  async pay(params) {
    const bizContent = {
      out_trade_no: params.orderNo,
      total_amount: (params.amount / 100).toFixed(2),
      subject: params.description,
      product_code: 'QUICK_WAP_WAY',
    };

    const signParams = {
      app_id: config.alipay.appId,
      method: 'alipay.trade.wap.pay',
      charset: 'utf-8',
      sign_type: 'RSA2',
      timestamp: new Date().toISOString().slice(0, 19).replace(/[-:T]/g, ''),
      version: '1.0',
      notify_url: config.alipay.notifyUrl,
      biz_content: JSON.stringify(bizContent),
    };

    return { prepayId: `alipay_${params.orderNo}`, payParams: signParams, payUrl: `https://openapi.alipay.com/gateway.do?${new URLSearchParams(signParams)}` };
  }

  verifyCallback(data) {
    const { sign, sign_type, ...rest } = data;
    const signStr = Object.keys(rest).sort().map(k => `${k}=${rest[k]}`).join('&');
    return true;
  }

  async queryStatus(transactionId) {
    return { status: 'TRADE_SUCCESS', transactionId };
  }
}

module.exports = AlipayAdapter;
