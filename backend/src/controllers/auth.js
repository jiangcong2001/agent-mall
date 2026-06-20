const axios = require('axios');
const User = require('../models/User');
const Setting = require('../models/Setting');
const { signToken } = require('../utils/jwt');
const config = require('../config');

exports.wechatLogin = async (req, res) => {
  try {
    const { code, nickName, avatarUrl } = req.body;
    const wxRes = await axios.get('https://api.weixin.qq.com/sns/oauth2/access_token', {
      params: {
        appid: config.wechat.appId,
        secret: config.wechat.appSecret,
        code,
        grant_type: 'authorization_code',
      },
    });
    const { openid } = wxRes.data;
    if (!openid) return res.status(400).json({ code: 400, msg: '微信授权失败' });

    let user = await User.findOne({ openid });
    if (!user) {
      user = await User.create({ openid, nickName: nickName || '', avatarUrl: avatarUrl || '', role: 'user' });
    } else {
      user.nickName = nickName || user.nickName;
      user.avatarUrl = avatarUrl || user.avatarUrl;
      await user.save();
    }
    const token = signToken({ userId: user._id });
    res.json({ code: 0, data: { user, token } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.phoneLogin = async (req, res) => {
  try {
    const { phone } = req.body;
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({ phone, role: 'user' });
    }
    const token = signToken({ userId: user._id });
    res.json({ code: 0, data: { user, token } });
  } catch (err) {
    res.status(500).json({ code: 500, msg: err.message });
  }
};

exports.sendSms = async (req, res) => {
  res.json({ code: 0, msg: '验证码已发送（开发环境：123456）' });
};

exports.getMe = async (req, res) => {
  res.json({ code: 0, data: { user: req.user } });
};
