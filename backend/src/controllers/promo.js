const QRCode = require('qrcode');

function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

exports.generateQRCode = async (req, res) => {
  try {
    const promoCode = uuidv4().slice(0, 8);
    const qrcodeData = `${process.env.BASE_URL || 'http://localhost:3000'}/promo/${promoCode}`;
    const qrDataUrl = await QRCode.toDataURL(qrcodeData);
    res.json({ code: 0, data: { promoCode, qrcodeImage: qrDataUrl, url: qrcodeData } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

const PromoRecord = require('../models/PromoRecord');
const User = require('../models/User');
const Order = require('../models/Order');

exports.promoLanding = async (req, res) => {
  try {
    const { code } = req.params;
    await PromoRecord.create({ promoCode: code, visitorIp: req.ip, userAgent: req.headers['user-agent'] });
    res.redirect(`/?promoCode=${code}`);
  } catch (err) {
    res.redirect('/');
  }
};
