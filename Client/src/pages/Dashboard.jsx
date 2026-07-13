import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Trash2, TrendingUp, TrendingDown, Eye } from 'lucide-react';
import { customFetch as fetch } from '../utils/api';


function Dashboard({ token }) {
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Trending and Watchlist
  const fetchData = async () => {
    try {
      // Fetch trending
      const trendingRes = await fetch('/api/stocks/trending');
      const trendingData = await trendingRes.json();
      setTrending(trendingData);

      // Fetch watchlist
      const watchlistRes = await fetch('/api/stocks/watchlist', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const watchlistData = await watchlistRes.json();
      setWatchlist(watchlistData);
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Set interval to poll for live price ticks every 5 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 5000);

    return () => clearInterval(interval);
  }, [token]);

  // Handle Search Input
  useEffect(() => {
    const performSearch = async () => {
      if (!searchQuery) {
        setSearchResults([]);
        return;
      }
      try {
        const res = await fetch(`/api/stocks/list?search=${searchQuery}`);
        const data = await res.json();
        setSearchResults(data);
      } catch (err) {
        console.error('Error searching stocks:', err);
      }
    };

    const delayDebounce = setTimeout(() => {
      performSearch();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Add stock to watchlist
  const handleAddToWatchlist = async (symbol) => {
    try {
      const res = await fetch('/api/stocks/watchlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ symbol })
      });
      if (res.ok) {
        setSearchQuery(''); // clear search
        fetchData(); // refresh watchlist
      } else {
        const errData = await res.json();
        alert(errData.message || 'Error adding to watchlist');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Remove stock from watchlist
  const handleRemoveFromWatchlist = async (symbol) => {
    try {
      const res = await fetch(`/api/stocks/watchlist/${symbol}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchData(); // refresh watchlist
      }
    } catch (err) {
      console.error(err);
    }
  };

  const navigateToChart = (symbol) => {
    navigate(`/stock/${symbol}`);
  };

  if (loading && trending.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.2rem', color: '#0f62ac' }}>
        Loading stocks dashboard...
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar: Trending Stocks */}
      <aside className="trending-sidebar">
        <h2 className="trending-title">Trending stocks</h2>
        <div className="trending-list">
          {trending.map(stock => {
            const isPositive = stock.changePercent >= 0;
            return (
              <div 
                key={stock.symbol} 
                className="stock-card" 
                onClick={() => navigateToChart(stock.symbol)}
              >
                <div className="stock-info">
                  <span className="stock-card-name">{stock.name}</span>
                  <span className="stock-card-symbol">{stock.symbol}</span>
                </div>
                <div className="stock-card-values">
                  <span className="stock-card-price">$ {stock.price.toFixed(2)}</span>
                  <span className={`stock-card-change ${isPositive ? 'positive' : 'negative'}`}>
                    {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Content: Search & Watchlist */}
      <section className="main-dashboard-section">
        <div className="dashboard-header-row">
          <h2 className="section-title">
            {searchQuery ? 'Search Results' : 'Watchlist'}
          </h2>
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

        {searchQuery ? (
          // Search Results
          <div className="card-list">
            {searchResults.length > 0 ? (
              searchResults.map(stock => {
                const isWatched = watchlist.some(w => w.symbol === stock.symbol);
                return (
                  <div key={stock.symbol} className="watchlist-card">
                    <span className="nasdaq-badge">NASDAQ</span>
                    
                    <div className="watchlist-details">
                      <span className="watchlist-label">Stock name</span>
                      <span className="watchlist-val">{stock.name}</span>
                    </div>

                    <div className="watchlist-details">
                      <span className="watchlist-label">Symbol</span>
                      <span className="watchlist-val symbol">{stock.symbol}</span>
                    </div>

                    <div className="watchlist-details">
                      <span className="watchlist-label">Price</span>
                      <span className="watchlist-val price">$ {stock.price.toFixed(2)}</span>
                    </div>

                    <div className="watchlist-actions">
                      {isWatched ? (
                        <button 
                          className="btn-secondary" 
                          disabled 
                          style={{ borderColor: '#cbd5e1', color: '#94a3b8', cursor: 'default' }}
                        >
                          Watched
                        </button>
                      ) : (
                        <button 
                          className="btn-secondary" 
                          onClick={() => handleAddToWatchlist(stock.symbol)}
                        >
                          <Plus size={16} />
                          Add
                        </button>
                      )}
                      
                      <button 
                        className="view-chart-btn" 
                        onClick={() => navigateToChart(stock.symbol)}
                      >
                        View Chart
                      </button>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="empty-state">No matching stocks found for "{searchQuery}"</div>
            )}
          </div>
        ) : (
          // Watchlist (Saved Stocks)
          <div className="card-list">
            {watchlist.length > 0 ? (
              watchlist.map(stock => (
                <div key={stock.symbol} className="watchlist-card">
                  <span className="nasdaq-badge">NASDAQ</span>
                  
                  <div className="watchlist-details" style={{ flex: 1, alignItems: 'flex-start', paddingLeft: '2rem' }}>
                    <span className="watchlist-label">Stock name</span>
                    <span className="watchlist-val" style={{ textAlign: 'left' }}>{stock.name}</span>
                  </div>

                  <div className="watchlist-details" style={{ width: '80px' }}>
                    <span className="watchlist-label">Symbol</span>
                    <span className="watchlist-val symbol">{stock.symbol}</span>
                  </div>

                  <div className="watchlist-details" style={{ width: '120px' }}>
                    <span className="watchlist-label">Stock Type</span>
                    <span className="watchlist-val" style={{ fontSize: '0.85rem' }}>{stock.type}</span>
                  </div>

                  <div className="watchlist-actions">
                    <button 
                      className="view-chart-btn" 
                      onClick={() => navigateToChart(stock.symbol)}
                    >
                      View Chart
                    </button>
                    
                    <button 
                      className="watchlist-remove-btn" 
                      onClick={() => handleRemoveFromWatchlist(stock.symbol)}
                      title="Remove from Watchlist"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                Your watchlist is empty. Enter a stock symbol in the search box to find and watch stocks (e.g. TSLA, NVDA, NIO).
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
