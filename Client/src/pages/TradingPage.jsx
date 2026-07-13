import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ZoomIn, ZoomOut, Search, Hand, Home, Grid, AlertCircle, CheckCircle } from 'lucide-react';
import StockChart from '../components/StockChart';
import { customFetch as fetch } from '../utils/api';


function TradingPage({ token, user, refreshUser }) {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const [stockInfo, setStockInfo] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [isBuy, setIsBuy] = useState(true); // true = Buy, false = Sell
  const [productType, setProductType] = useState('Intraday');
  const [quantity, setQuantity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch stock current price and history
  const fetchStockData = async () => {
    try {
      const infoRes = await fetch(`/api/stocks/price/${symbol}`);
      if (!infoRes.ok) {
        throw new Error('Stock not found');
      }
      const infoData = await infoRes.json();
      setStockInfo(infoData);

      const historyRes = await fetch(`/api/stocks/history/${symbol}`);
      const historyDataJson = await historyRes.json();
      setHistoryData(historyDataJson);

      setLoading(false);
    } catch (err) {
      console.error(err);
      navigate('/');
    }
  };

  useEffect(() => {
    fetchStockData();

    // Poll live tick prices every 4 seconds
    const interval = setInterval(() => {
      fetchStockData();
    }, 4000);

    return () => clearInterval(interval);
  }, [symbol]);

  // Reset notifications when toggling action
  useEffect(() => {
    setMessage('');
    setErrorMsg('');
  }, [isBuy]);

  const handleTradeSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setErrorMsg('');

    if (quantity <= 0) {
      setErrorMsg('Please enter a quantity greater than 0');
      return;
    }

    try {
      const res = await fetch('/api/trading/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          symbol,
          orderType: productType,
          action: isBuy ? 'Buy' : 'Sell',
          quantity: parseInt(quantity)
        })
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || 'Trade execution failed');
      } else {
        setMessage(`Success! ${isBuy ? 'Bought' : 'Sold'} ${quantity} shares of ${symbol}`);
        setQuantity(0);
        refreshUser(); // update header balance
      }
    } catch (err) {
      setErrorMsg('Network error placing trade');
    }
  };

  if (loading || !stockInfo) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.2rem', color: '#0f62ac' }}>
        Loading stock market data for {symbol}...
      </div>
    );
  }

  const livePrice = stockInfo.price;
  const totalPrice = livePrice * quantity;

  return (
    <div className="trading-layout">
      {/* Left Column: Ticker & Chart */}
      <div className="chart-section">
        <div className="chart-header">
          <div className="chart-title-box">
            <h1 className="chart-ticker">{symbol} NASDAQ</h1>
          </div>
          
          {/* Chart visual controls */}
          <div className="chart-controls">
            <button className="chart-btn" title="Zoom In"><ZoomIn size={16} /></button>
            <button className="chart-btn" title="Zoom Out"><ZoomOut size={16} /></button>
            <button className="chart-btn" title="Search"><Search size={16} /></button>
            <button className="chart-btn" title="Pan"><Hand size={16} /></button>
            <button className="chart-btn" title="Home/Reset" onClick={fetchStockData}><Home size={16} /></button>
            <button className="chart-btn" title="Toggle Layout"><Grid size={16} /></button>
          </div>
        </div>

        {/* Custom Canvas Chart */}
        <div className="chart-canvas-container">
          <StockChart data={historyData} symbol={symbol} />
        </div>
      </div>

      {/* Right Column: Trading Panel */}
      <div className="trading-form-panel">
        
        {/* Buy / Sell buttons */}
        <div className="trading-action-selector">
          <button 
            type="button"
            className={`action-select-btn buy ${isBuy ? 'active' : ''}`}
            onClick={() => setIsBuy(true)}
          >
            Buy @ $ {livePrice.toFixed(4)}
          </button>
          <button 
            type="button"
            className={`action-select-btn sell ${!isBuy ? 'active' : ''}`}
            onClick={() => setIsBuy(false)}
          >
            Sell @ $ {livePrice.toFixed(4)}
          </button>
        </div>

        {/* Card Form */}
        <div className="trading-form-card">
          {errorMsg && (
            <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.8rem', fontSize: '0.8rem' }}>
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}
          {message && (
            <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.8rem', fontSize: '0.8rem' }}>
              <CheckCircle size={14} />
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleTradeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div className="form-group">
              <label className="form-label">Product type</label>
              <select 
                className="form-input" 
                value={productType}
                onChange={(e) => setProductType(e.target.value)}
                style={{ backgroundColor: '#fff', cursor: 'pointer' }}
              >
                <option value="Intraday">Intraday</option>
                <option value="Delivery">Delivery</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input 
                type="number" 
                className="form-input"
                min="0"
                value={quantity === 0 ? '' : quantity}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuantity(val === '' ? 0 : Math.max(0, parseInt(val)));
                }}
                placeholder="0"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Total price</label>
              <input 
                type="text" 
                className="form-input total-price-readonly"
                value={`$ ${totalPrice.toFixed(4)}`}
                readOnly
              />
            </div>

            <button 
              type="submit" 
              className={`btn-trade-execute ${isBuy ? 'buy' : 'sell'}`}
            >
              {isBuy ? 'Buy now' : 'Sell now'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default TradingPage;
