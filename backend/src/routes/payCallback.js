const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/payCallback');

router.post('/wechat', ctrl.wechatCallback);
router.post('/alipay', ctrl.alipayCallback);
router.get('/yipay', ctrl.yipayCallback);
router.get('/mapay', ctrl.mapayCallback);

module.exports = router;
