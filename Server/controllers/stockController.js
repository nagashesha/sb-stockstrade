const stockEngine = require('../utils/stockEngine');
const Watchlist = require('../models/Watchlist');

exports.getTrending = (req, res) => {
  try {
    const list = stockEngine.getTrendingStocks();
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving trending stocks' });
  }
};

exports.getStocksList = (req, res) => {
  try {
    const query = req.query.search || '';
    const list = stockEngine.searchStocks(query);
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving stocks list' });
  }
};

exports.getHistory = (req, res) => {
  try {
    const symbol = req.params.symbol;
    const history = stockEngine.getHistoricalData(symbol);
    if (history.length === 0) {
      return res.status(404).json({ message: 'Stock symbol not found' });
    }
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving historical data' });
  }
};

exports.getPrice = (req, res) => {
  try {
    const symbol = req.params.symbol;
    const priceData = stockEngine.getCurrentPrice(symbol);
    if (!priceData) {
      return res.status(404).json({ message: 'Stock symbol not found' });
    }
    res.json(priceData);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving stock price' });
  }
};

// Watchlist Controllers
exports.getWatchlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const watchlistEntries = await Watchlist.find({ userId });
    
    // Enrich each symbol with live stock data
    const enrichedList = watchlistEntries.map(entry => {
      const liveData = stockEngine.getCurrentPrice(entry.symbol);
      if (liveData) {
        return {
          id: entry._id,
          symbol: entry.symbol,
          name: liveData.name,
          type: liveData.type,
          price: liveData.price,
          changeAmount: liveData.changeAmount,
          changePercent: liveData.changePercent
        };
      }
      return {
        id: entry._id,
        symbol: entry.symbol,
        name: 'Unknown',
        type: 'Unknown',
        price: 0,
        changeAmount: 0,
        changePercent: 0
      };
    });
    
    res.json(enrichedList);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching watchlist' });
  }
};

exports.addToWatchlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { symbol } = req.body;

    if (!symbol) {
      return res.status(400).json({ message: 'Symbol is required' });
    }

    const upperSymbol = symbol.toUpperCase();
    if (!stockEngine.getCurrentPrice(upperSymbol)) {
      return res.status(400).json({ message: 'Invalid stock symbol' });
    }

    // Check if already in watchlist
    const existing = await Watchlist.findOne({ userId, symbol: upperSymbol });
    if (existing) {
      return res.status(400).json({ message: 'Stock is already in your watchlist' });
    }

    const entry = new Watchlist({
      userId,
      symbol: upperSymbol
    });

    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error adding to watchlist' });
  }
};

exports.removeFromWatchlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { symbol } = req.params;

    if (!symbol) {
      return res.status(400).json({ message: 'Symbol is required' });
    }

    const upperSymbol = symbol.toUpperCase();
    const result = await Watchlist.findOneAndDelete({ userId, symbol: upperSymbol });
    
    if (!result) {
      return res.status(404).json({ message: 'Stock not found in your watchlist' });
    }

    res.json({ message: 'Removed from watchlist successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error removing from watchlist' });
  }
};
