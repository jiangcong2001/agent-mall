const crypto = require('crypto');
const axios = require('axios');
const BaseAdapter = require('./BaseAdapter');
const config = require('../config');

class MapayAdapter extends BaseAdapter {
  getChannelName() { return 'mapay'; }

  async pay(params) {
    const data = {
      id: config.mapay.appId,
      type: 1,
      price: (params.amount / 100).toFixed(2),
      pay_id: params.orderNo,
      param: params.description,
    };

    const signStr = Object.keys(data).sort().map(k => `${k}=${data[k]}`).join('&') + config.mapay.appKey;
    data.sign = crypto.createHash('md5').update(signStr).digest('hex');

    const payUrl = `${config.mapay.apiUrl}/Api/createOrder?${new URLSearchParams(data)}`;
    return { prepayId: `mapay_${params.orderNo}`, payParams: data, payUrl };
  }

  verifyCallback(data) {
    const { sign, ...rest } = data;
    const signStr = Object.keys(rest).sort().map(k => `${k}=${rest[k]}`).join('&') + config.mapay.appKey;
    const expectSign = crypto.createHash('md5').update(signStr).digest('hex');
    return sign === expectSign;
  }

  async queryStatus(transactionId) {
    return { status: 'SUCCESS', transactionId };
  }
}

module.exports = MapayAdapter;
