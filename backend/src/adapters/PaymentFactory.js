const WechatPayAdapter = require('./wechat');
const AlipayAdapter = require('./alipay');
const YipayAdapter = require('./yipay');
const MapayAdapter = require('./mapay');
const QRCodePayAdapter = require('./qrcode-pay');

const adapters = {
  wechat: WechatPayAdapter,
  alipay: AlipayAdapter,
  yipay: YipayAdapter,
  mapay: MapayAdapter,
  qrcode: QRCodePayAdapter,
};

class PaymentFactory {
  static create(channel) {
    const Adapter = adapters[channel];
    if (!Adapter) throw new Error(`不支持的支付渠道: ${channel}`);
    return new Adapter();
  }
}

module.exports = PaymentFactory;
