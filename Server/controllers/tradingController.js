const User = require('../models/User');
const Order = require('../models/Order');
const Portfolio = require('../models/Portfolio');
const stockEngine = require('../utils/stockEngine');

exports.placeOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { symbol, orderType, action, quantity } = req.body;

    if (!symbol || !action || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Missing or invalid fields' });
    }

    const upperSymbol = symbol.toUpperCase();
    const stockInfo = stockEngine.getCurrentPrice(upperSymbol);
    if (!stockInfo) {
      return res.status(400).json({ message: 'Invalid stock symbol' });
    }

    const price = stockInfo.price;
    const totalValue = price * quantity;
    const user = await User.findById(userId);

    if (action === 'Buy') {
      if (user.balance < totalValue) {
        return res.status(400).json({ message: 'Insufficient trading balance' });
      }

      // Deduct balance
      user.balance -= totalValue;
      await user.save();

      // Update Portfolio
      let holding = await Portfolio.findOne({ userId, symbol: upperSymbol });
      if (holding) {
        const newQty = holding.quantity + quantity;
        const newAvg = ((holding.avgPrice * holding.quantity) + (price * quantity)) / newQty;
        holding.quantity = newQty;
        holding.avgPrice = parseFloat(newAvg.toFixed(4));
        await holding.save();
      } else {
        holding = new Portfolio({
          userId,
          stockName: stockInfo.name,
          symbol: upperSymbol,
          quantity,
          avgPrice: price
        });
        await holding.save();
      }

      // Log Order
      const order = new Order({
        userId,
        stockName: stockInfo.name,
        symbol: upperSymbol,
        orderType: orderType || 'Intraday',
        action: 'Buy',
        quantity,
        price,
        totalValue,
        status: 'Completed'
      });
      await order.save();

      return res.status(201).json({
        message: 'Order completed successfully',
        balance: user.balance,
        order
      });

    } else if (action === 'Sell') {
      // Check Portfolio Holdings
      let holding = await Portfolio.findOne({ userId, symbol: upperSymbol });
      if (!holding || holding.quantity < quantity) {
        return res.status(400).json({ message: 'Insufficient stock holdings to sell' });
      }

      // Credit balance
      user.balance += totalValue;
      await user.save();

      // Update Portfolio
      const newQty = holding.quantity - quantity;
      if (newQty === 0) {
        await Portfolio.findByIdAndDelete(holding._id);
      } else {
        holding.quantity = newQty;
        await holding.save();
      }

      // Log Order
      const order = new Order({
        userId,
        stockName: stockInfo.name,
        symbol: upperSymbol,
        orderType: orderType || 'Intraday',
        action: 'Sell',
        quantity,
        price,
        totalValue,
        status: 'Completed'
      });
      await order.save();

      return res.status(201).json({
        message: 'Order completed successfully',
        balance: user.balance,
        order
      });
    } else {
      return res.status(400).json({ message: 'Invalid action: must be Buy or Sell' });
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error placing order' });
  }
};

exports.getPortfolio = async (req, res) => {
  try {
    const userId = req.user.id;
    const holdings = await Portfolio.find({ userId });
    
    // Enrich with current market prices to show real-time value
    const enrichedHoldings = holdings.map(item => {
      const liveData = stockEngine.getCurrentPrice(item.symbol);
      const currentPrice = liveData ? liveData.price : item.avgPrice;
      const totalValue = currentPrice * item.quantity;
      const initialCost = item.avgPrice * item.quantity;
      const profitLoss = totalValue - initialCost;
      const profitLossPercent = initialCost > 0 ? (profitLoss / initialCost) * 100 : 0;

      return {
        id: item._id,
        symbol: item.symbol,
        stockName: item.stockName,
        quantity: item.quantity,
        avgPrice: item.avgPrice,
        currentPrice: parseFloat(currentPrice.toFixed(4)),
        totalValue: parseFloat(totalValue.toFixed(4)),
        profitLoss: parseFloat(profitLoss.toFixed(4)),
        profitLossPercent: parseFloat(profitLossPercent.toFixed(2))
      };
    });

    res.json(enrichedHoldings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error retrieving portfolio' });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error retrieving order history' });
  }
};
