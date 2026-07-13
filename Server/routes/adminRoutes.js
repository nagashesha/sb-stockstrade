const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { auth, adminOnly } = require('../middleware/auth');

router.get('/users', auth, adminOnly, adminController.getAllUsers);
router.get('/orders', auth, adminOnly, adminController.getAllOrders);
router.get('/transactions', auth, adminOnly, adminController.getAllTransactions);

module.exports = router;
