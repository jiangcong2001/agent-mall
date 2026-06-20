const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/promo');

router.get('/:code', ctrl.promoLanding);

module.exports = router;
