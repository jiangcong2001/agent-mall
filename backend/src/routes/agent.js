const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/agent');
const { auth, requireRole } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const config = require('../config');

const upload = multer({ dest: path.join(__dirname, '../../', config.uploadDir) });

router.use(auth);
router.use(requireRole('agent'));
router.get('/pending-orders', ctrl.getPendingOrders);
router.post('/pay', ctrl.agentPay);
router.get('/records', ctrl.getAgentRecords);
router.post('/pay/upload-voucher', upload.single('voucher'), ctrl.uploadVoucher);

module.exports = router;
