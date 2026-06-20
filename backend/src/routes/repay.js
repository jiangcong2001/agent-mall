const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/repay');
const { auth } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const config = require('../config');

const upload = multer({ dest: path.join(__dirname, '../../', config.uploadDir) });

router.use(auth);
router.post('/', ctrl.userRepay);
router.post('/upload-voucher', upload.single('voucher'), ctrl.uploadRepayVoucher);

module.exports = router;
