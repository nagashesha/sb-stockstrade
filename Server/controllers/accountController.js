const User = require('../models/User');
const Transaction = require('../models/Transaction');

exports.deposit = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, paymentMode } = req.body;

    if (!amount || amount <= 0 || !paymentMode) {
      return res.status(400).json({ message: 'Amount and payment mode are required' });
    }

    if (!['IMPS', 'net banking'].includes(paymentMode)) {
      return res.status(400).json({ message: 'Invalid payment mode. Must be IMPS or net banking' });
    }

    const user = await User.findById(userId);
    user.balance += parseFloat(amount);
    await user.save();

    const transaction = new Transaction({
      userId,
      amount,
      action: 'Deposit',
      paymentMode
    });
    await transaction.save();

    res.status(201).json({
      message: 'Deposit successful',
      balance: user.balance,
      transaction
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during deposit' });
  }
};

exports.withdraw = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, paymentMode } = req.body;

    if (!amount || amount <= 0 || !paymentMode) {
      return res.status(400).json({ message: 'Amount and payment mode are required' });
    }

    if (!['IMPS', 'net banking'].includes(paymentMode)) {
      return res.status(400).json({ message: 'Invalid payment mode. Must be IMPS or net banking' });
    }

    const user = await User.findById(userId);
    if (user.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance to withdraw' });
    }

    user.balance -= parseFloat(amount);
    await user.save();

    const transaction = new Transaction({
      userId,
      amount,
      action: 'Withdraw',
      paymentMode
    });
    await transaction.save();

    res.status(201).json({
      message: 'Withdrawal successful',
      balance: user.balance,
      transaction
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during withdrawal' });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const list = await Transaction.find({ userId }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error retrieving transactions list' });
  }
};
