const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/product');

router.get('/', ctrl.getProducts);
router.get('/:id', ctrl.getProductDetail);

module.exports = router;
