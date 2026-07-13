import React, { useState, useEffect } from 'react';
import { PlusCircle, ArrowDownCircle, History, X } from 'lucide-react';
import { customFetch as fetch } from '../utils/api';


function ProfilePage({ token, user, refreshUser }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  
  // Modal Form States
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('IMPS');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/account/transactions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setTransactions(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [token]);

  const handleDepositSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!amount || parseFloat(amount) <= 0) {
      setErrorMsg('Please enter a valid amount');
      return;
    }

    try {
      const res = await fetch('/api/account/deposit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount: parseFloat(amount), paymentMode })
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || 'Deposit failed');
      } else {
        setIsDepositOpen(false);
        setAmount('');
        setPaymentMode('IMPS');
        refreshUser(); // update balance
        fetchTransactions(); // refresh transaction logs
      }
    } catch (err) {
      setErrorMsg('Network error executing deposit');
    }
  };

  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!amount || parseFloat(amount) <= 0) {
      setErrorMsg('Please enter a valid amount');
      return;
    }

    try {
      const res = await fetch('/api/account/withdraw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount: parseFloat(amount), paymentMode })
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.message || 'Withdrawal failed');
      } else {
        setIsWithdrawOpen(false);
        setAmount('');
        setPaymentMode('IMPS');
        refreshUser(); // update balance
        fetchTransactions(); // refresh transaction logs
      }
    } catch (err) {
      setErrorMsg('Network error executing withdrawal');
    }
  };

  const formatTime = (timeString) => {
    const date = new Date(timeString);
    // Format to match exact style: Wed Aug 16 2023 02:16:34
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const dayName = days[date.getDay()];
    const monthName = months[date.getMonth()];
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    const time = date.toTimeString().split(' ')[0];
    
    return `${dayName} ${monthName} ${day} ${year} ${time}`;
  };

  if (loading && transactions.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.2rem', color: '#0f62ac' }}>
        Loading account details...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Page Title */}
      <h1 className="account-title">My Account</h1>

      {/* User Balance Card */}
      <div className="account-card">
        <div className="account-username">{user.username}</div>
        
        <div className="balance-box">
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="balance-label">Trading balance</span>
            <span className="balance-amount">$ {user.balance.toFixed(2)}</span>
          </div>

          <div className="balance-actions">
            <button 
              className="btn-secondary" 
              onClick={() => { setIsDepositOpen(true); setErrorMsg(''); }}
            >
              <PlusCircle size={16} />
              Add Funds
            </button>
            
            <button 
              className="btn-secondary" 
              onClick={() => { setIsWithdrawOpen(true); setErrorMsg(''); }}
            >
              <ArrowDownCircle size={16} />
              Withdraw
            </button>

            <button 
              className="btn-primary" 
              style={{ backgroundColor: '#4c6ef5' }}
              onClick={() => {
                document.getElementById('transactions-list')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <History size={16} />
              Transaction History
            </button>
          </div>
        </div>
      </div>

      {/* Transactions Section */}
      <section id="transactions-list" className="transactions-section">
        <h2 className="section-title" style={{ fontSize: '1.6rem', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
          Transactions
        </h2>

        <div className="card-list">
          {transactions.length > 0 ? (
            transactions.map(tx => (
              <div key={tx._id} className="transaction-card">
                <div>
                  <div className="transaction-label">Amount</div>
                  <div className="transaction-val amount">$ {tx.amount.toFixed(2)}</div>
                </div>

                <div>
                  <div className="transaction-label">Action</div>
                  <div className="transaction-val action" style={{ color: tx.action === 'Deposit' ? '#2e7d32' : '#d32f2f' }}>
                    {tx.action}
                  </div>
                </div>

                <div>
                  <div className="transaction-label">Payment mode</div>
                  <div className="transaction-val" style={{ color: '#4a5568', fontWeight: '500' }}>
                    {tx.paymentMode}
                  </div>
                </div>

                <div>
                  <div className="transaction-label">Time</div>
                  <div className="transaction-val time">{formatTime(tx.createdAt)}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              No deposit or withdrawal transactions found.
            </div>
          )}
        </div>
      </section>

      {/* Deposit Funds Modal */}
      {isDepositOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setIsDepositOpen(false)}><X size={20} /></button>
            <h3 className="modal-title">Deposit Virtual Funds</h3>

            {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

            <form onSubmit={handleDepositSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  className="form-input"
                  placeholder="Enter deposit amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Payment Mode</label>
                <select 
                  className="form-input"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                >
                  <option value="IMPS">IMPS</option>
                  <option value="net banking">net banking</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsDepositOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Deposit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Withdraw Funds Modal */}
      {isWithdrawOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setIsWithdrawOpen(false)}><X size={20} /></button>
            <h3 className="modal-title">Withdraw Virtual Funds</h3>

            {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

            <form onSubmit={handleWithdrawSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  className="form-input"
                  placeholder="Enter withdrawal amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Payment Mode</label>
                <select 
                  className="form-input"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                >
                  <option value="IMPS">IMPS</option>
                  <option value="net banking">net banking</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsWithdrawOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ backgroundColor: '#d32f2f' }}>Withdraw</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default ProfilePage;
