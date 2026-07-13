const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');
const { auth } = require('../middleware/auth');

// Public routes
router.get('/trending', stockController.getTrending);
router.get('/list', stockController.getStocksList);
router.get('/history/:symbol', stockController.getHistory);
router.get('/price/:symbol', stockController.getPrice);

// Protected routes (watchlist)
router.get('/watchlist', auth, stockController.getWatchlist);
router.post('/watchlist', auth, stockController.addToWatchlist);
router.delete('/watchlist/:symbol', auth, stockController.removeFromWatchlist);

module.exports = router;
