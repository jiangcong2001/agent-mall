const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/auth');
const { auth } = require('../middleware/auth');

router.post('/login/wechat', ctrl.wechatLogin);
router.post('/login/phone', ctrl.phoneLogin);
router.post('/send-sms', ctrl.sendSms);
router.get('/me', auth, ctrl.getMe);

module.exports = router;
