const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/cart');
const { auth } = require('../middleware/auth');

router.use(auth);
router.get('/', ctrl.getCart);
router.post('/', ctrl.addToCart);
router.put('/:productId', ctrl.updateCartItem);
router.delete('/:productId', ctrl.removeFromCart);

module.exports = router;
