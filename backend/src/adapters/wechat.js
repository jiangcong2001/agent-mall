const crypto = require('crypto');
const axios = require('axios');
const BaseAdapter = require('./BaseAdapter');
const config = require('../config');

class WechatPayAdapter extends BaseAdapter {
  getChannelName() { return 'wechat'; }

  async pay(params) {
    const nonceStr = crypto.randomBytes(16).toString('hex');
    const prepayId = `wx_prepay_${Date.now()}_${nonceStr.slice(0, 8)}`;

    const payParams = {
      appId: config.wechat.appId,
      timeStamp: String(Math.floor(Date.now() / 1000)),
      nonceStr,
      package: `prepay_id=${prepayId}`,
      signType: 'MD5',
    };

    const signStr = Object.keys(payParams).sort().map(k => `${k}=${payParams[k]}`).join('&') + `&key=${config.wechat.apiKey}`;
    payParams.paySign = crypto.createHash('md5').update(signStr).digest('hex').toUpperCase();

    return { prepayId, payParams };
  }

  verifyCallback(data) {
    const { sign, ...rest } = data;
    const signStr = Object.keys(rest).sort().map(k => `${k}=${rest[k]}`).join('&') + `&key=${config.wechat.apiKey}`;
    const expectSign = crypto.createHash('md5').update(signStr).digest('hex').toUpperCase();
    return sign === expectSign;
  }

  async queryStatus(transactionId) {
    return { status: 'SUCCESS', transactionId };
  }
}

module.exports = WechatPayAdapter;
