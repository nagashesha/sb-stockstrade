import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import TradingPage from './pages/TradingPage';
import PortfolioPage from './pages/PortfolioPage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import AdminUsers from './pages/AdminUsers';
import AdminOrders from './pages/AdminOrders';
import AdminTransactions from './pages/AdminTransactions';
import { customFetch as fetch, isDemoModeActive, setDemoMode } from './utils/api';


function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch current user details when token changes
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch user');
        }
        return res.json();
      })
      .then(data => {
        setUser(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        // Clear invalid token
        setToken('');
        setUser(null);
        localStorage.removeItem('token');
        setLoading(false);
      });
    } else {
      localStorage.removeItem('token');
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  const handleLogin = (jwtToken, userData) => {
    setUser(userData);
    setToken(jwtToken);
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
  };

  // Helper to refresh user data (like balance after trades/deposits)
  const refreshUser = () => {
    if (!token) return;
    fetch('/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(res => res.json())
    .then(data => {
      setUser(data);
    })
    .catch(err => console.error('Error refreshing user details', err));
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'sans-serif', fontSize: '1.2rem', color: '#0f62ac' }}>
        Loading SB Stocks...
      </div>
    );
  }

  // Not logged in: Show landing page (Login/Register)
  if (!token || !user) {
    return <LandingPage onLogin={handleLogin} />;
  }

  // Logged in as Admin
  if (user.role === 'admin') {
    return (
      <Router>
        <div className="app-container">
          {isDemoModeActive() && (
            <div style={{ backgroundColor: '#feebc8', color: '#c05621', padding: '0.5rem 1rem', fontSize: '0.85rem', fontWeight: '600', textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', borderBottom: '1px solid #fbd38d' }}>
              <span>Interactive Demo Mode active: Data is saved in local browser storage.</span>
              <button onClick={() => { setDemoMode(false); window.location.reload(); }} style={{ backgroundColor: '#dd6b20', color: '#fff', border: 'none', padding: '0.25rem 0.6rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700' }}>Exit Demo</button>
            </div>
          )}
          <Header user={user} onLogout={handleLogout} />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<AdminUsers token={token} />} />
              <Route path="/users" element={<AdminUsers token={token} />} />
              <Route path="/orders" element={<AdminOrders token={token} />} />
              <Route path="/transactions" element={<AdminTransactions token={token} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    );
  }

  // Logged in as Regular User
  return (
    <Router>
      <div className="app-container">
        {isDemoModeActive() && (
          <div style={{ backgroundColor: '#feebc8', color: '#c05621', padding: '0.5rem 1rem', fontSize: '0.85rem', fontWeight: '600', textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', borderBottom: '1px solid #fbd38d' }}>
            <span>Interactive Demo Mode active: Data is saved in local browser storage.</span>
            <button onClick={() => { setDemoMode(false); window.location.reload(); }} style={{ backgroundColor: '#dd6b20', color: '#fff', border: 'none', padding: '0.25rem 0.6rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700' }}>Exit Demo</button>
          </div>
        )}
        <Header user={user} onLogout={handleLogout} />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard token={token} />} />
            <Route path="/portfolio" element={<PortfolioPage token={token} />} />
            <Route path="/history" element={<HistoryPage token={token} />} />
            <Route path="/profile" element={<ProfilePage token={token} user={user} refreshUser={refreshUser} />} />
            <Route path="/stock/:symbol" element={<TradingPage token={token} user={user} refreshUser={refreshUser} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
