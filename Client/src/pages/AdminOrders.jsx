import React, { useState, useEffect } from 'react';
import { customFetch as fetch } from '../utils/api';


function AdminOrders({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/admin/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setOrders(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching admin orders:', err);
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.2rem', color: '#0f62ac' }}>
        Loading all user orders...
      </div>
    );
  }

  return (
    <div className="main-dashboard-section" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="dashboard-header-row">
        <h2 className="section-title">My Orders</h2>
      </div>

      <div className="admin-card-list">
        {orders.length > 0 ? (
          orders.map(order => (
            <div key={order._id} className="admin-card orders">
              <div>
                <div className="admin-label">UserId</div>
                <div className="admin-val id-link" style={{ fontSize: '0.78rem' }} title={order.userId?._id || order.userId}>
                  {order.userId?._id || order.userId}
                </div>
              </div>

              <div>
                <div className="admin-label">Order Type</div>
                <div className="admin-val bold">{order.orderType}</div>
              </div>

              <div style={{ flex: 1 }}>
                <div className="admin-label">Stock name</div>
                <div className="admin-val" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxDirectives: '100%' }}>
                  {order.stockName}
                </div>
              </div>

              <div>
                <div className="admin-label">Symbol</div>
                <div className="admin-val symbol bold">{order.symbol}</div>
              </div>

              <div>
                <div className="admin-label">Order type</div>
                <div className="admin-val" style={{ fontWeight: '600', color: order.action === 'Buy' ? '#12b886' : '#fa5252' }}>
                  {order.action}
                </div>
              </div>

              <div>
                <div className="admin-label">Stocks</div>
                <div className="admin-val bold">{order.quantity}</div>
              </div>

              <div>
                <div className="admin-label">order price</div>
                <div className="admin-val bold">$ {order.price.toFixed(2)}</div>
              </div>

              <div>
                <div className="admin-label">order total value</div>
                <div className="admin-val bold" style={{ color: '#0f62ac' }}>$ {order.totalValue.toFixed(2)}</div>
              </div>

              <div>
                <div className="admin-label">order status</div>
                <div className="admin-val status-badge" style={{ color: order.status === 'Completed' ? '#2e7d32' : '#e53e3e' }}>
                  {order.status}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">No orders have been placed yet.</div>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;
