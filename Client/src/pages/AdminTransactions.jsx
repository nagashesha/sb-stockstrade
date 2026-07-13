import React, { useState, useEffect } from 'react';
import { customFetch as fetch } from '../utils/api';


function AdminTransactions({ token }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await fetch('/api/admin/transactions', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setTransactions(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching admin transactions:', err);
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [token]);

  const formatTime = (timeString) => {
    const date = new Date(timeString);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const dayName = days[date.getDay()];
    const monthName = months[date.getMonth()];
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    const time = date.toTimeString().split(' ')[0];
    
    return `${dayName} ${monthName} ${day} ${year} ${time}`;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.2rem', color: '#0f62ac' }}>
        Loading all transactions...
      </div>
    );
  }

  return (
    <div className="main-dashboard-section" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="dashboard-header-row">
        <h2 className="section-title">All Transactions</h2>
      </div>

      <div className="admin-card-list">
        {transactions.length > 0 ? (
          transactions.map(tx => (
            <div key={tx._id} className="admin-card transactions">
              <div>
                <span className="admin-label">UserId </span>
                <span className="admin-val id-link" title={tx.userId?._id || tx.userId}>
                  {tx.userId?._id || tx.userId}
                </span>
              </div>
              
              <div>
                <span className="admin-label">Amount </span>
                <span className="admin-val bold" style={{ color: '#0f62ac' }}>$ {tx.amount.toFixed(2)}</span>
              </div>

              <div>
                <span className="admin-label">Action </span>
                <span className="admin-val bold" style={{ color: tx.action === 'Deposit' ? '#2e7d32' : '#d32f2f' }}>
                  {tx.action}
                </span>
              </div>

              <div>
                <span className="admin-label">Payment mode </span>
                <span className="admin-val">{tx.paymentMode}</span>
              </div>

              <div>
                <span className="admin-label">Time </span>
                <span className="admin-val" style={{ color: '#718096', fontSize: '0.85rem' }}>
                  {formatTime(tx.createdAt)}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">No transaction logs found.</div>
        )}
      </div>
    </div>
  );
}

export default AdminTransactions;
