const crypto = require('crypto');
const axios = require('axios');
const BaseAdapter = require('./BaseAdapter');
const config = require('../config');

class YipayAdapter extends BaseAdapter {
  getChannelName() { return 'yipay'; }

  async pay(params) {
    const data = {
      pid: config.yipay.appId,
      type: 'alipay',
      out_trade_no: params.orderNo,
      notify_url: '',
      return_url: '',
      name: params.description,
      money: (params.amount / 100).toFixed(2),
    };

    const signStr = Object.keys(data).sort().map(k => `${k}=${data[k]}`).join('&') + config.yipay.appKey;
    data.sign = crypto.createHash('md5').update(signStr).digest('hex');
    data.sign_type = 'MD5';

    const payUrl = `${config.yipay.apiUrl}/submit.php?${new URLSearchParams(data)}`;
    return { prepayId: `yipay_${params.orderNo}`, payParams: data, payUrl };
  }

  verifyCallback(data) {
    const { sign, sign_type, ...rest } = data;
    const signStr = Object.keys(rest).sort().map(k => `${k}=${rest[k]}`).join('&') + config.yipay.appKey;
    const expectSign = crypto.createHash('md5').update(signStr).digest('hex');
    return sign === expectSign;
  }

  async queryStatus(transactionId) {
    try {
      const res = await axios.get(`${config.yipay.apiUrl}/api.php`, {
        params: { act: 'order', pid: config.yipay.appId, key: config.yipay.appKey, out_trade_no: transactionId },
      });
      return { status: res.data.status === 1 ? 'SUCCESS' : 'PENDING', transactionId };
    } catch {
      return { status: 'PENDING', transactionId };
    }
  }
}

module.exports = YipayAdapter;
