const express = require('express');
const router = express.Router();
const productCtrl = require('../controllers/adminProduct');
const orderCtrl = require('../controllers/adminOrder');
const userCtrl = require('../controllers/adminUser');
const dashboardCtrl = require('../controllers/adminDashboard');
const settingsCtrl = require('../controllers/adminSettings');
const promoCtrl = require('../controllers/promo');
const { auth, requireRole } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const config = require('../config');

const upload = multer({ dest: path.join(__dirname, '../../', config.uploadDir) });

router.use(auth);
router.use(requireRole('admin'));

router.get('/products', productCtrl.getProducts);
router.post('/products', productCtrl.saveProduct);
router.put('/products/:id', productCtrl.saveProduct);
router.patch('/products/:id/status', productCtrl.updateProductStatus);
router.delete('/products/:id', productCtrl.deleteProduct);

router.get('/categories', productCtrl.getCategories);
router.post('/categories', productCtrl.saveCategory);
router.put('/categories/:id', productCtrl.saveCategory);
router.delete('/categories/:id', productCtrl.deleteCategory);

router.get('/orders', orderCtrl.getOrders);
router.put('/orders/:id/status', orderCtrl.updateOrderStatus);
router.put('/orders/:id/ship', orderCtrl.shipOrder);
router.put('/orders/:id/review-voucher', orderCtrl.reviewVoucher);
router.get('/payment-logs', orderCtrl.getPaymentLogs);

router.get('/users', userCtrl.getUsers);
router.put('/users/:id', userCtrl.updateUser);

router.get('/dashboard', dashboardCtrl.getDashboard);
router.get('/promo-stats', dashboardCtrl.getPromoStats);

router.get('/settings', settingsCtrl.getSettings);
router.put('/settings', settingsCtrl.updateSettings);

router.post('/qrcode/generate', promoCtrl.generateQRCode);
router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ code: 400, msg: '请选择文件' });
  res.json({ code: 0, data: { url: `/uploads/${req.file.filename}` } });
});

module.exports = router;
