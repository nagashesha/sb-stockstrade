import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { TrendingUp, User as UserIcon, LogOut } from 'lucide-react';

function Header({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogoutClick = (e) => {
    e.preventDefault();
    onLogout();
    navigate('/');
  };

  const isAdmin = user && user.role === 'admin';

  return (
    <header className="header">
      <div className="header-logo" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
        <TrendingUp size={28} strokeWidth={2.5} />
        <span>{isAdmin ? 'SB Stocks (Admin)' : 'SB Stocks'}</span>
      </div>

      <nav className="header-nav">
        {isAdmin ? (
          <>
            <NavLink to="/" className={({ isActive }) => isActive ? "header-link active" : "header-link"}>
              Home
            </NavLink>
            <NavLink to="/users" className={({ isActive }) => isActive ? "header-link active" : "header-link"}>
              Users
            </NavLink>
            <NavLink to="/orders" className={({ isActive }) => isActive ? "header-link active" : "header-link"}>
              Orders
            </NavLink>
            <NavLink to="/transactions" className={({ isActive }) => isActive ? "header-link active" : "header-link"}>
              Transactions
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/" className={({ isActive }) => isActive ? "header-link active" : "header-link"}>
              Home
            </NavLink>
            <NavLink to="/portfolio" className={({ isActive }) => isActive ? "header-link active" : "header-link"}>
              Portfolio
            </NavLink>
            <NavLink to="/history" className={({ isActive }) => isActive ? "header-link active" : "header-link"}>
              History
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => isActive ? "header-link active" : "header-link"}>
              Profile
            </NavLink>
          </>
        )}
        <a href="#logout" onClick={handleLogoutClick} className="header-link" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <LogOut size={16} />
          <span>Logout</span>
        </a>
      </nav>
    </header>
  );
}

export default Header;
