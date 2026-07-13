const express = require('express');
const router = express.Router();
const accountController = require('../controllers/accountController');
const { auth } = require('../middleware/auth');

router.post('/deposit', auth, accountController.deposit);
router.post('/withdraw', auth, accountController.withdraw);
router.get('/transactions', auth, accountController.getTransactions);

module.exports = router;
