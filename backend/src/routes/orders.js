const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/order');
const { auth } = require('../middleware/auth');

router.use(auth);
router.post('/', ctrl.createOrder);
router.get('/', ctrl.getMyOrders);
router.get('/:id', ctrl.getOrderDetail);
router.get('/:id/share', ctrl.getShareInfo);
router.put('/:id/cancel', ctrl.cancelOrder);
router.put('/:id/confirm', ctrl.confirmReceive);

module.exports = router;
