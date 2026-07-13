const express = require('express');
const router = express.Router();
const tradingController = require('../controllers/tradingController');
const { auth } = require('../middleware/auth');

router.post('/order', auth, tradingController.placeOrder);
router.get('/portfolio', auth, tradingController.getPortfolio);
router.get('/orders', auth, tradingController.getOrders);

module.exports = router;
