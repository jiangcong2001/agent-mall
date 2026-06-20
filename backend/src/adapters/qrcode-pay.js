const BaseAdapter = require('./BaseAdapter');
const Setting = require('../models/Setting');

class QRCodePayAdapter extends BaseAdapter {
  getChannelName() { return 'qrcode'; }

  async pay(params) {
    const settings = await Setting.findOne();
    return {
      prepayId: `qrcode_${params.orderNo}`,
      payParams: { qrcodeImage: settings ? settings.qrcodePayImage : '' },
      payUrl: '',
    };
  }

  verifyCallback(data) {
    return true;
  }

  async queryStatus(transactionId) {
    return { status: 'PENDING', transactionId };
  }
}

module.exports = QRCodePayAdapter;
