import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { customFetch as fetch } from '../utils/api';


function PortfolioPage({ token }) {
  const navigate = useNavigate();
  const [portfolio, setPortfolio] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPortfolio = async () => {
    try {
      const res = await fetch('/api/trading/portfolio', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setPortfolio(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching portfolio:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();

    // Poll live prices for portfolio calculations every 5 seconds
    const interval = setInterval(() => {
      fetchPortfolio();
    }, 5000);

    return () => clearInterval(interval);
  }, [token]);

  const navigateToChart = (symbol) => {
    navigate(`/stock/${symbol}`);
  };

  // Filter portfolio list based on search query
  const filteredHoldings = portfolio.filter(item => 
    item.symbol.includes(searchQuery.toUpperCase()) || 
    item.stockName.toUpperCase().includes(searchQuery.toUpperCase())
  );

  if (loading && portfolio.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.2rem', color: '#0f62ac' }}>
        Loading portfolio details...
      </div>
    );
  }

  // Calculate total portfolio value
  const totalHoldingsValue = portfolio.reduce((acc, item) => acc + item.totalValue, 0);

  return (
    <div className="main-dashboard-section" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header Row */}
      <div className="dashboard-header-row">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <h2 className="section-title">My Portfolio</h2>
          {portfolio.length > 0 && (
            <span style={{ fontSize: '0.95rem', color: '#4a5568', fontWeight: '500' }}>
              Total Holdings Value: <strong style={{ color: '#0f62ac' }}>$ {totalHoldingsValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            </span>
          )}
        </div>
        <div className="search-container">
          <Search className="search-icon" size={18} />
          <input 
            type="text" 
            className="search-input" 
            placeholder="Enter Stock Symbol...." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Holdings List */}
      <div className="card-list">
        {filteredHoldings.length > 0 ? (
          filteredHoldings.map(item => (
            <div key={item.id} className="watchlist-card" style={{ padding: '1.2rem 1.5rem' }}>
              <span className="nasdaq-badge">NASDAQ</span>
              
              <div className="watchlist-details" style={{ flex: 1, alignItems: 'flex-start', paddingLeft: '2rem' }}>
                <span className="watchlist-label">Stock name</span>
                <span className="watchlist-val" style={{ textAlign: 'left' }}>{item.stockName}</span>
              </div>

              <div className="watchlist-details" style={{ width: '80px' }}>
                <span className="watchlist-label">Symbol</span>
                <span className="watchlist-val symbol">{item.symbol}</span>
              </div>

              <div className="watchlist-details" style={{ width: '80px' }}>
                <span className="watchlist-label">Stocks</span>
                <span className="watchlist-val" style={{ fontWeight: '600' }}>{item.quantity}</span>
              </div>

              <div className="watchlist-details" style={{ width: '110px' }}>
                <span className="watchlist-label">stock price</span>
                <span className="watchlist-val price">$ {item.currentPrice.toFixed(2)}</span>
              </div>

              <div className="watchlist-details" style={{ width: '120px' }}>
                <span className="watchlist-label">Total value</span>
                <span className="watchlist-val price" style={{ color: '#0f62ac', fontWeight: '700' }}>
                  $ {item.totalValue.toFixed(2)}
                </span>
              </div>

              <div className="watchlist-actions">
                <button 
                  className="view-chart-btn" 
                  onClick={() => navigateToChart(item.symbol)}
                >
                  View Chart
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            {portfolio.length === 0 
              ? "You don't own any stocks yet. Place a Buy order to start paper trading!" 
              : `No holdings match "${searchQuery}"`
            }
          </div>
        )}
      </div>
    </div>
  );
}

export default PortfolioPage;
