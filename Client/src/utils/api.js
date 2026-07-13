// Mock Database Initializer for Demo Mode
const initMockDB = () => {
  if (!localStorage.getItem('demo_users')) {
    localStorage.setItem('demo_users', JSON.stringify([
      { id: '64d26a8ecf13fe5ee9eae0aa', username: 'hola', email: 'hola@gmail.com', password: 'password', balance: 5375, role: 'user' },
      { id: '64d356decb064e2ba31f709a', username: 'jack', email: 'jack@gmail.com', password: 'password', balance: 19217, role: 'user' },
      { id: '64d47a00667d33122b28af5b', username: 'admin', email: 'admin@sbstocks.com', password: 'password', balance: 0, role: 'admin' }
    ]));
  }
  if (!localStorage.getItem('demo_watchlist')) {
    localStorage.setItem('demo_watchlist', JSON.stringify([
      { userId: '64d26a8ecf13fe5ee9eae0aa', symbol: 'TSLA' },
      { userId: '64d26a8ecf13fe5ee9eae0aa', symbol: 'NVDA' },
      { userId: '64d26a8ecf13fe5ee9eae0aa', symbol: 'NIO' }
    ]));
  }
  if (!localStorage.getItem('demo_orders')) {
    localStorage.setItem('demo_orders', JSON.stringify([
      {
        _id: 'ord_1',
        userId: { _id: '64d26a8ecf13fe5ee9eae0aa', username: 'hola', email: 'hola@gmail.com' },
        stockName: 'NVIDIA Corporation',
        symbol: 'NVDA',
        orderType: 'Intraday',
        action: 'Buy',
        quantity: 2,
        price: 174.98,
        totalValue: 349.96,
        status: 'Completed',
        createdAt: new Date(Date.now() - 3600000).toISOString()
      }
    ]));
  }
  if (!localStorage.getItem('demo_transactions')) {
    localStorage.setItem('demo_transactions', JSON.stringify([
      { _id: 'tx_1', userId: '64d26a8ecf13fe5ee9eae0aa', amount: 500, action: 'Withdraw', paymentMode: 'IMPS', createdAt: '2026-07-10T14:16:34.000Z' },
      { _id: 'tx_2', userId: '64d26a8ecf13fe5ee9eae0aa', amount: 165, action: 'Deposit', paymentMode: 'net banking', createdAt: '2026-07-10T14:15:24.000Z' },
      { _id: 'tx_3', userId: '64d26a8ecf13fe5ee9eae0aa', amount: 1019, action: 'Withdraw', paymentMode: 'IMPS', createdAt: '2026-07-09T09:02:55.000Z' }
    ]));
  }
  if (!localStorage.getItem('demo_portfolio')) {
    localStorage.setItem('demo_portfolio', JSON.stringify([
      { userId: '64d26a8ecf13fe5ee9eae0aa', stockName: 'NVIDIA Corporation', symbol: 'NVDA', quantity: 2, avgPrice: 174.98 }
    ]));
  }
};

// Initial stocks list
const DEMO_STOCKS = {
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

// Frontend live prices generator (keeps running in memory)
const livePrices = {};
Object.keys(DEMO_STOCKS).forEach(sym => {
  livePrices[sym] = {
    price: DEMO_STOCKS[sym].basePrice,
    changePercent: DEMO_STOCKS[sym].changePercent,
    changeAmount: DEMO_STOCKS[sym].basePrice * (DEMO_STOCKS[sym].changePercent / 100)
  };
});

// Volatility simulation in client
setInterval(() => {
  Object.keys(livePrices).forEach(sym => {
    const data = livePrices[sym];
    const change = (Math.random() - 0.5) * 0.002;
    data.price = parseFloat((data.price * (1 + change)).toFixed(4));
    data.changeAmount = parseFloat((data.price - DEMO_STOCKS[sym].basePrice).toFixed(4));
    data.changePercent = parseFloat(((data.changeAmount / DEMO_STOCKS[sym].basePrice) * 100).toFixed(2));
  });
}, 4000);

// Client-side candle generator
const getDemoHistory = (symbol) => {
  const current = livePrices[symbol.toUpperCase()] || { price: 100 };
  const candles = [];
  let priceTracker = current.price * 0.98;
  const now = new Date();
  
  for (let i = 0; i < 50; i++) {
    const open = priceTracker;
    const change = (Math.random() - 0.48) * (open * 0.004);
    const close = open + change;
    const high = Math.max(open, close) + (Math.random() * open * 0.002);
    const low = Math.min(open, close) - (Math.random() * open * 0.002);
    const time = new Date(now.getTime() - (50 - i) * 60 * 1000);
    
    candles.push({
      time: time.toTimeString().split(' ')[0],
      open,
      high,
      low,
      close,
      volume: Math.floor(Math.random() * 4000) + 100
    });
    priceTracker = close;
  }
  candles[candles.length - 1].close = current.price;
  return candles;
};

// Check if server is running or we should use demo mode
export const isDemoModeActive = () => {
  return localStorage.getItem('sbstocks_demo_mode') === 'true';
};

export const setDemoMode = (active) => {
  localStorage.setItem('sbstocks_demo_mode', active ? 'true' : 'false');
  if (active) initMockDB();
};

// Wrapper for fetch requests
export const customFetch = async (url, options = {}) => {
  // If demo mode is active, handle calls locally
  if (isDemoModeActive()) {
    return handleDemoRequest(url, options);
  }

  // Otherwise, attempt actual fetch request
  try {
    const res = await fetch(url, options);
    return res;
  } catch (err) {
    // If backend connection fails, auto-activate Demo Mode and run request locally
    console.warn('Backend server is offline. Activating Interactive Demo Mode.');
    setDemoMode(true);
    // Reload window to reflect demo mode state cleanly across header
    window.location.reload();
    return handleDemoRequest(url, options);
  }
};

// Mock Server Response Handler
const handleDemoRequest = (url, options) => {
  initMockDB();
  const path = url.split('?')[0];
  const method = options.method || 'GET';
  const body = options.body ? JSON.parse(options.body) : null;
  const token = localStorage.getItem('token') || 'demo_token';
  
  // Extract user context from token
  const users = JSON.parse(localStorage.getItem('demo_users'));
  const currentUserId = localStorage.getItem('demo_current_user_id') || '64d26a8ecf13fe5ee9eae0aa';
  let currentUser = users.find(u => u.id === currentUserId || u._id === currentUserId);

  if (!currentUser && users.length > 0) {
    currentUser = users[0];
  }

  const successRes = (data, status = 200) => {
    return {
      ok: true,
      status,
      json: async () => data
    };
  };

  const errorRes = (message, status = 400) => {
    return {
      ok: false,
      status,
      json: async () => ({ message })
    };
  };

  // Auth Routes
  if (path === '/api/auth/register') {
    const { username, email, password } = body;
    const exists = users.find(u => u.email === email);
    if (exists) return errorRes('User already exists');

    const role = email.toLowerCase().includes('admin') ? 'admin' : 'user';
    const newUser = {
      id: 'usr_' + Math.random().toString(36).substr(2, 9),
      _id: 'usr_' + Math.random().toString(36).substr(2, 9),
      username,
      email,
      password,
      balance: 5000,
      role
    };
    users.push(newUser);
    localStorage.setItem('demo_users', JSON.stringify(users));
    localStorage.setItem('demo_current_user_id', newUser.id);

    return successRes({
      token: 'demo_token_' + newUser.id,
      user: newUser
    }, 201);
  }

  if (path === '/api/auth/login') {
    const { email, password } = body;
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return errorRes('Invalid email or password');

    localStorage.setItem('demo_current_user_id', user.id || user._id);
    return successRes({
      token: 'demo_token_' + (user.id || user._id),
      user
    });
  }

  if (path === '/api/auth/me') {
    if (!currentUser) return errorRes('Unauthenticated', 401);
    return successRes({
      _id: currentUser.id || currentUser._id,
      id: currentUser.id || currentUser._id,
      username: currentUser.username,
      email: currentUser.email,
      role: currentUser.role,
      balance: currentUser.balance
    });
  }

  // Stock Routes
  if (path === '/api/stocks/trending') {
    const list = ['TSLA', 'KVUE', 'JNJ', 'NIO', 'AMC', 'NU'].map(sym => ({
      symbol: sym,
      name: DEMO_STOCKS[sym].name,
      price: livePrices[sym].price,
      changePercent: livePrices[sym].changePercent,
      changeAmount: livePrices[sym].changeAmount
    }));
    return successRes(list);
  }

  if (path === '/api/stocks/list') {
    // Parse query search parameter
    const searchParam = url.split('search=')[1] || '';
    const query = decodeURIComponent(searchParam).toUpperCase();
    const list = Object.keys(DEMO_STOCKS)
      .filter(sym => sym.includes(query) || DEMO_STOCKS[sym].name.toUpperCase().includes(query))
      .map(sym => ({
        symbol: sym,
        name: DEMO_STOCKS[sym].name,
        type: DEMO_STOCKS[sym].type,
        price: livePrices[sym].price,
        changePercent: livePrices[sym].changePercent,
        changeAmount: livePrices[sym].changeAmount
      }));
    return successRes(list);
  }

  if (path.startsWith('/api/stocks/price/')) {
    const symbol = path.split('/').pop().toUpperCase();
    if (!DEMO_STOCKS[symbol]) return errorRes('Stock not found', 404);
    return successRes({
      symbol,
      name: DEMO_STOCKS[symbol].name,
      type: DEMO_STOCKS[symbol].type,
      price: livePrices[symbol].price,
      changePercent: livePrices[symbol].changePercent,
      changeAmount: livePrices[symbol].changeAmount
    });
  }

  if (path.startsWith('/api/stocks/history/')) {
    const symbol = path.split('/').pop().toUpperCase();
    if (!DEMO_STOCKS[symbol]) return errorRes('Stock not found', 404);
    return successRes(getDemoHistory(symbol));
  }

  // Watchlist Routes
  if (path === '/api/stocks/watchlist') {
    const wlist = JSON.parse(localStorage.getItem('demo_watchlist')) || [];
    const userWlist = wlist.filter(w => w.userId === currentUser.id || w.userId === currentUser._id);
    
    if (method === 'GET') {
      const enriched = userWlist.map(entry => {
        const live = livePrices[entry.symbol] || { price: 0, changePercent: 0, changeAmount: 0 };
        return {
          id: entry.symbol,
          symbol: entry.symbol,
          name: DEMO_STOCKS[entry.symbol]?.name || 'Unknown',
          type: DEMO_STOCKS[entry.symbol]?.type || 'Unknown',
          price: live.price,
          changePercent: live.changePercent,
          changeAmount: live.changeAmount
        };
      });
      return successRes(enriched);
    }
    
    if (method === 'POST') {
      const { symbol } = body;
      const upper = symbol.toUpperCase();
      if (!DEMO_STOCKS[upper]) return errorRes('Invalid stock symbol');
      
      const alreadyWatched = wlist.some(w => (w.userId === currentUser.id || w.userId === currentUser._id) && w.symbol === upper);
      if (alreadyWatched) return errorRes('Stock already watched');

      wlist.push({ userId: currentUser.id || currentUser._id, symbol: upper });
      localStorage.setItem('demo_watchlist', JSON.stringify(wlist));
      return successRes({ symbol: upper }, 201);
    }
  }

  if (path.startsWith('/api/stocks/watchlist/')) {
    const symbol = path.split('/').pop().toUpperCase();
    let wlist = JSON.parse(localStorage.getItem('demo_watchlist')) || [];
    wlist = wlist.filter(w => !((w.userId === currentUser.id || w.userId === currentUser._id) && w.symbol === symbol));
    localStorage.setItem('demo_watchlist', JSON.stringify(wlist));
    return successRes({ message: 'Removed' });
  }

  // Trading Routes
  if (path === '/api/trading/order') {
    const { symbol, orderType, action, quantity } = body;
    const live = livePrices[symbol.toUpperCase()];
    if (!live) return errorRes('Invalid stock');

    const totalValue = live.price * quantity;
    let portfolio = JSON.parse(localStorage.getItem('demo_portfolio')) || [];
    let orders = JSON.parse(localStorage.getItem('demo_orders')) || [];

    if (action === 'Buy') {
      if (currentUser.balance < totalValue) {
        return errorRes('Insufficient balance');
      }
      currentUser.balance -= totalValue;
      
      // Update users list
      const uIdx = users.findIndex(u => u.id === currentUser.id || u._id === currentUser._id);
      users[uIdx].balance = currentUser.balance;
      localStorage.setItem('demo_users', JSON.stringify(users));

      // Update Portfolio
      let holding = portfolio.find(p => (p.userId === currentUser.id || p.userId === currentUser._id) && p.symbol === symbol.toUpperCase());
      if (holding) {
        const newQty = holding.quantity + quantity;
        holding.avgPrice = parseFloat((((holding.avgPrice * holding.quantity) + (live.price * quantity)) / newQty).toFixed(4));
        holding.quantity = newQty;
      } else {
        portfolio.push({
          userId: currentUser.id || currentUser._id,
          stockName: DEMO_STOCKS[symbol.toUpperCase()].name,
          symbol: symbol.toUpperCase(),
          quantity,
          avgPrice: live.price
        });
      }
      localStorage.setItem('demo_portfolio', JSON.stringify(portfolio));

      // Add Order log
      const newOrder = {
        _id: 'ord_' + Math.random().toString(36).substr(2, 9),
        userId: { _id: currentUser.id || currentUser._id, username: currentUser.username, email: currentUser.email },
        stockName: DEMO_STOCKS[symbol.toUpperCase()].name,
        symbol: symbol.toUpperCase(),
        orderType: orderType || 'Intraday',
        action: 'Buy',
        quantity,
        price: live.price,
        totalValue,
        status: 'Completed',
        createdAt: new Date().toISOString()
      };
      orders.unshift(newOrder);
      localStorage.setItem('demo_orders', JSON.stringify(orders));

      return successRes({ balance: currentUser.balance, order: newOrder }, 201);
    }

    if (action === 'Sell') {
      let holding = portfolio.find(p => (p.userId === currentUser.id || p.userId === currentUser._id) && p.symbol === symbol.toUpperCase());
      if (!holding || holding.quantity < quantity) {
        return errorRes('Insufficient holdings');
      }

      currentUser.balance += totalValue;
      const uIdx = users.findIndex(u => u.id === currentUser.id || u._id === currentUser._id);
      users[uIdx].balance = currentUser.balance;
      localStorage.setItem('demo_users', JSON.stringify(users));

      // Update Portfolio
      holding.quantity -= quantity;
      if (holding.quantity === 0) {
        portfolio = portfolio.filter(p => !((p.userId === currentUser.id || p.userId === currentUser._id) && p.symbol === symbol.toUpperCase()));
      }
      localStorage.setItem('demo_portfolio', JSON.stringify(portfolio));

      // Add Order log
      const newOrder = {
        _id: 'ord_' + Math.random().toString(36).substr(2, 9),
        userId: { _id: currentUser.id || currentUser._id, username: currentUser.username, email: currentUser.email },
        stockName: DEMO_STOCKS[symbol.toUpperCase()].name,
        symbol: symbol.toUpperCase(),
        orderType: orderType || 'Intraday',
        action: 'Sell',
        quantity,
        price: live.price,
        totalValue,
        status: 'Completed',
        createdAt: new Date().toISOString()
      };
      orders.unshift(newOrder);
      localStorage.setItem('demo_orders', JSON.stringify(orders));

      return successRes({ balance: currentUser.balance, order: newOrder }, 201);
    }
  }

  if (path === '/api/trading/portfolio') {
    const portfolio = JSON.parse(localStorage.getItem('demo_portfolio')) || [];
    const userHoldings = portfolio.filter(p => p.userId === currentUser.id || p.userId === currentUser._id);
    const enriched = userHoldings.map(item => {
      const live = livePrices[item.symbol] || { price: item.avgPrice };
      const currentPrice = live.price;
      const totalValue = currentPrice * item.quantity;
      const initialCost = item.avgPrice * item.quantity;
      const profitLoss = totalValue - initialCost;
      const profitLossPercent = initialCost > 0 ? (profitLoss / initialCost) * 100 : 0;
      
      return {
        id: item.symbol,
        symbol: item.symbol,
        stockName: item.stockName,
        quantity: item.quantity,
        avgPrice: item.avgPrice,
        currentPrice,
        totalValue,
        profitLoss,
        profitLossPercent
      };
    });
    return successRes(enriched);
  }

  if (path === '/api/trading/orders') {
    const orders = JSON.parse(localStorage.getItem('demo_orders')) || [];
    const userOrders = orders.filter(o => o.userId === currentUser.id || o.userId === currentUser._id || o.userId?._id === currentUser.id || o.userId?._id === currentUser._id);
    return successRes(userOrders);
  }

  // Account Routes
  if (path === '/api/account/deposit') {
    const { amount, paymentMode } = body;
    currentUser.balance += amount;
    const uIdx = users.findIndex(u => u.id === currentUser.id || u._id === currentUser._id);
    users[uIdx].balance = currentUser.balance;
    localStorage.setItem('demo_users', JSON.stringify(users));

    const txs = JSON.parse(localStorage.getItem('demo_transactions')) || [];
    const newTx = {
      _id: 'tx_' + Math.random().toString(36).substr(2, 9),
      userId: currentUser.id || currentUser._id,
      amount,
      action: 'Deposit',
      paymentMode,
      createdAt: new Date().toISOString()
    };
    txs.unshift(newTx);
    localStorage.setItem('demo_transactions', JSON.stringify(txs));

    return successRes({ balance: currentUser.balance, transaction: newTx }, 201);
  }

  if (path === '/api/account/withdraw') {
    const { amount, paymentMode } = body;
    if (currentUser.balance < amount) return errorRes('Insufficient balance');
    
    currentUser.balance -= amount;
    const uIdx = users.findIndex(u => u.id === currentUser.id || u._id === currentUser._id);
    users[uIdx].balance = currentUser.balance;
    localStorage.setItem('demo_users', JSON.stringify(users));

    const txs = JSON.parse(localStorage.getItem('demo_transactions')) || [];
    const newTx = {
      _id: 'tx_' + Math.random().toString(36).substr(2, 9),
      userId: currentUser.id || currentUser._id,
      amount,
      action: 'Withdraw',
      paymentMode,
      createdAt: new Date().toISOString()
    };
    txs.unshift(newTx);
    localStorage.setItem('demo_transactions', JSON.stringify(txs));

    return successRes({ balance: currentUser.balance, transaction: newTx }, 201);
  }

  if (path === '/api/account/transactions') {
    const txs = JSON.parse(localStorage.getItem('demo_transactions')) || [];
    const userTxs = txs.filter(t => t.userId === currentUser.id || t.userId === currentUser._id);
    return successRes(userTxs);
  }

  // Admin Routes
  if (path === '/api/admin/users') {
    if (currentUser.role !== 'admin') return errorRes('Access Denied', 403);
    const normalUsers = users.filter(u => u.role !== 'admin').map(u => ({
      _id: u.id || u._id,
      username: u.username,
      email: u.email,
      balance: u.balance
    }));
    return successRes(normalUsers);
  }

  if (path === '/api/admin/orders') {
    if (currentUser.role !== 'admin') return errorRes('Access Denied', 403);
    const allOrders = JSON.parse(localStorage.getItem('demo_orders')) || [];
    return successRes(allOrders);
  }

  if (path === '/api/admin/transactions') {
    if (currentUser.role !== 'admin') return errorRes('Access Denied', 403);
    const allTxs = JSON.parse(localStorage.getItem('demo_transactions')) || [];
    const usersMap = {};
    users.forEach(u => { usersMap[u.id || u._id] = { username: u.username, email: u.email }; });
    
    const enrichedTxs = allTxs.map(t => ({
      ...t,
      userId: {
        _id: t.userId,
        username: usersMap[t.userId]?.username || 'Unknown',
        email: usersMap[t.userId]?.email || 'Unknown'
      }
    }));
    return successRes(enrichedTxs);
  }

  return errorRes('Route not found', 404);
};
