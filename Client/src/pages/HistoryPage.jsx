import React, { useState, useEffect } from 'react';
import { customFetch as fetch } from '../utils/api';


function HistoryPage({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/trading/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setOrders(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching order history:', err);
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.2rem', color: '#0f62ac' }}>
        Loading order history...
      </div>
    );
  }

  return (
    <div className="main-dashboard-section" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header Row */}
      <div className="dashboard-header-row">
        <h2 className="section-title">My Orders</h2>
      </div>

      {/* Orders List */}
      <div className="card-list">
        {orders.length > 0 ? (
          orders.map(order => (
            <div key={order._id} className="watchlist-card" style={{ padding: '1.2rem 1.5rem' }}>
              <span className="order-badge">{order.orderType}</span>
              
              <div className="watchlist-details" style={{ flex: 1, alignItems: 'flex-start', paddingLeft: '2rem' }}>
                <span className="watchlist-label">Stock name</span>
                <span className="watchlist-val" style={{ textAlign: 'left' }}>{order.stockName}</span>
              </div>

              <div className="watchlist-details" style={{ width: '80px' }}>
                <span className="watchlist-label">Symbol</span>
                <span className="watchlist-val symbol">{order.symbol}</span>
              </div>

              <div className="watchlist-details" style={{ width: '100px' }}>
                <span className="watchlist-label">Order type</span>
                <span className="watchlist-val" style={{ fontWeight: '600', color: order.action === 'Buy' ? '#12b886' : '#fa5252' }}>
                  {order.action}
                </span>
              </div>

              <div className="watchlist-details" style={{ width: '80px' }}>
                <span className="watchlist-label">Stocks</span>
                <span className="watchlist-val" style={{ fontWeight: '600' }}>{order.quantity}</span>
              </div>

              <div className="watchlist-details" style={{ width: '110px' }}>
                <span className="watchlist-label">order price</span>
                <span className="watchlist-val price">$ {order.price.toFixed(2)}</span>
              </div>

              <div className="watchlist-details" style={{ width: '130px' }}>
                <span className="watchlist-label">order total value</span>
                <span className="watchlist-val price" style={{ fontWeight: '700', color: '#1a202c' }}>
                  $ {order.totalValue.toFixed(2)}
                </span>
              </div>

              <div className="watchlist-details" style={{ width: '110px' }}>
                <span className="watchlist-label">order status</span>
                <span className="status-badge" style={{ color: order.status === 'Completed' ? '#2e7d32' : '#e53e3e' }}>
                  {order.status}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            No orders found in your trading history.
          </div>
        )}
      </div>
    </div>
  );
}

export default HistoryPage;
