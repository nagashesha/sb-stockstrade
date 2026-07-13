// In-memory Mock Stock Market Engine
// Generates realistic price fluctuations and historical data for US Stocks.

const STOCKS = {
  TSLA: { name: "Tesla, Inc.", symbol: "TSLA", type: "Common Stock", basePrice: 228.02, changePercent: -3.16 },
  KVUE: { name: "Kenvue Inc.", symbol: "KVUE", type: "Common Stock", basePrice: 23.49, changePercent: -1.42 },
  JNJ: { name: "Johnson & Johnson", symbol: "JNJ", type: "Common Stock", basePrice: 172.53, changePercent: -0.32 },
  NIO: { name: "NIO Inc.", symbol: "NIO", type: "Depositary Receipt", basePrice: 11.18, changePercent: -3.63 },
  AMC: { name: "AMC Entertainment Holdings, Inc.", symbol: "AMC", type: "Common Stock", basePrice: 3.68, changePercent: 1.90 },
  NU: { name: "Nu Holdings Ltd.", symbol: "NU", type: "Common Stock", basePrice: 8.165, changePercent: -3.41 },
  AACG: { name: "ATA Creativity Global", symbol: "AACG", type: "Depositary Receipt", basePrice: 1.20, changePercent: 0.85 },
  AACI: { name: "Armada Acquisition Corp. I", symbol: "AACI", type: "Common Stock", basePrice: 10.52, changePercent: -0.15 },
  AACIU: { name: "Armada Acquisition Corp. I Unit", symbol: "AACIU", type: "Common Stock", basePrice: 10.60, changePercent: 0.00 },
  AACIW: { name: "Armada Acquisition Corp. I Warrants", symbol: "AACIW", type: "Common Stock", basePrice: 0.15, changePercent: 2.10 },
  AACOU: { name: "Advancit Acquisition Corp. I", symbol: "AACOU", type: "Common Stock", basePrice: 10.25, changePercent: -0.05 },
  NVDA: { name: "NVIDIA Corporation", symbol: "NVDA", type: "Common Stock", basePrice: 174.98, changePercent: 1.45 }
};

// Initialize current prices and historical data cache
const activePrices = {};
const historicalCache = {};

Object.keys(STOCKS).forEach(sym => {
  activePrices[sym] = {
    price: STOCKS[sym].basePrice,
    changePercent: STOCKS[sym].changePercent,
    changeAmount: STOCKS[sym].basePrice * (STOCKS[sym].changePercent / 100)
  };
});

// Periodic price updates (every 4 seconds) to simulate real-time volatility
setInterval(() => {
  Object.keys(activePrices).forEach(sym => {
    const data = activePrices[sym];
    const base = STOCKS[sym].basePrice;
    
    // Random walk fluctuation: -0.15% to +0.15%
    const change = (Math.random() - 0.5) * 0.003;
    let newPrice = data.price * (1 + change);
    
    // Clamp within 10% of basePrice to prevent extreme drift
    if (newPrice > base * 1.1) newPrice = base * 1.1;
    if (newPrice < base * 0.9) newPrice = base * 0.9;
    
    const changeAmount = newPrice - base;
    const changePercent = (changeAmount / base) * 100;
    
    activePrices[sym] = {
      price: parseFloat(newPrice.toFixed(4)),
      changeAmount: parseFloat(changeAmount.toFixed(4)),
      changePercent: parseFloat(changePercent.toFixed(2))
    };
  });
}, 4000);

// Helper to generate candlestick charts
function generateCandles(symbol, numCandles = 60) {
  const current = activePrices[symbol] || { price: 100 };
  const candles = [];
  let priceTracker = current.price * (1 - (numCandles * 0.001)); // Start lower or offset
  
  const now = new Date();
  
  for (let i = 0; i < numCandles; i++) {
    // Generate logical open, high, low, close
    const open = priceTracker;
    const change = (Math.random() - 0.48) * (open * 0.005); // slight upward bias for visuals
    const close = open + change;
    
    const high = Math.max(open, close) + (Math.random() * open * 0.002);
    const low = Math.min(open, close) - (Math.random() * open * 0.002);
    
    // Timestamp offset by (numCandles - i) minutes
    const time = new Date(now.getTime() - (numCandles - i) * 60 * 1000);
    const timeString = time.toTimeString().split(' ')[0]; // HH:MM:SS
    
    candles.push({
      time: timeString,
      open: parseFloat(open.toFixed(4)),
      high: parseFloat(high.toFixed(4)),
      low: parseFloat(low.toFixed(4)),
      close: parseFloat(close.toFixed(4)),
      volume: Math.floor(Math.random() * 5000) + 500
    });
    
    priceTracker = close;
  }
  
  // Replace final candle's close with the actual live price
  if (candles.length > 0) {
    candles[candles.length - 1].close = current.price;
  }
  
  return candles;
}

module.exports = {
  STOCKS,
  getCurrentPrice: (symbol) => {
    const sym = symbol.toUpperCase();
    if (!activePrices[sym]) return null;
    return {
      symbol: sym,
      name: STOCKS[sym].name,
      type: STOCKS[sym].type,
      ...activePrices[sym]
    };
  },
  getTrendingStocks: () => {
    // Return TSLA, KVUE, JNJ, NIO, AMC, NU as trending stocks
    const trendingSymbols = ['TSLA', 'KVUE', 'JNJ', 'NIO', 'AMC', 'NU'];
    return trendingSymbols.map(sym => ({
      symbol: sym,
      name: STOCKS[sym].name,
      ...activePrices[sym]
    }));
  },
  getAllStocks: () => {
    return Object.keys(STOCKS).map(sym => ({
      symbol: sym,
      name: STOCKS[sym].name,
      type: STOCKS[sym].type,
      ...activePrices[sym]
    }));
  },
  getHistoricalData: (symbol) => {
    const sym = symbol.toUpperCase();
    if (!STOCKS[sym]) return [];
    return generateCandles(sym, 50);
  },
  searchStocks: (query) => {
    if (!query) return Object.keys(STOCKS).map(sym => ({ symbol: sym, name: STOCKS[sym].name, type: STOCKS[sym].type, ...activePrices[sym] }));
    const cleanQuery = query.toUpperCase();
    return Object.keys(STOCKS)
      .filter(sym => sym.includes(cleanQuery) || STOCKS[sym].name.toUpperCase().includes(cleanQuery))
      .map(sym => ({
        symbol: sym,
        name: STOCKS[sym].name,
        type: STOCKS[sym].type,
        ...activePrices[sym]
      }));
  }
};
