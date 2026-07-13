import React, { useState } from 'react';
import { Mail, Lock, User, TrendingUp, Play } from 'lucide-react';
import { customFetch as fetch, setDemoMode } from '../utils/api';


function LandingPage({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isRegistering) {
      // Register
      if (!username || !email || !password) {
        setError('Please fill in all fields');
        return;
      }
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || 'Registration failed');
        } else {
          setSuccess('Account created! Logging you in...');
          setTimeout(() => {
            onLogin(data.token, data.user);
          }, 1000);
        }
      } catch (err) {
        setError('Network error during registration');
      }
    } else {
      // Login
      if (!email || !password) {
        setError('Please fill in all fields');
        return;
      }
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || 'Invalid credentials');
        } else {
          onLogin(data.token, data.user);
        }
      } catch (err) {
        setError('Network error during login');
      }
    }
  };

  const handleLaunchDemo = async (roleType) => {
    setError('');
    setSuccess('');
    setDemoMode(true);
    const demoEmail = roleType === 'admin' ? 'admin@sbstocks.com' : 'hola@gmail.com';
    const demoPassword = 'password';

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Demo activation failed');
      } else {
        setSuccess(`Launching ${roleType} demo...`);
        setTimeout(() => {
          onLogin(data.token, data.user);
        }, 800);
      }
    } catch (err) {
      setError('Error starting demo mode');
    }
  };

  return (
    <div className="app-container" style={{ backgroundColor: '#ffffff' }}>
      {/* Landing Header */}
      <header className="header" style={{ padding: '0.8rem 4rem' }}>
        <div className="header-logo">
          <TrendingUp size={26} strokeWidth={2.5} />
          <span>SB Stocks</span>
        </div>
        <div style={{ display: 'flex', gap: '2rem', fontSize: '0.92rem' }}>
          <a href="#home" className="header-link active">Home</a>
          <a href="#about" className="header-link" style={{ opacity: 0.85 }}>About</a>
          <a href="#join" onClick={() => setIsRegistering(true)} className="header-link" style={{ opacity: 0.85 }}>Join now</a>
        </div>
      </header>

      {/* Main Grid Content */}
      <div className="main-content" style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem' }}>
        <div className="landing-grid">
          
          {/* Left Column: Title & Login Form */}
          <div className="landing-left" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h1 className="landing-title" style={{ fontSize: '3rem', fontWeight: '800', letterSpacing: '-0.5px' }}>
                SB Stock Trading
              </h1>
              <p className="landing-desc" style={{ marginTop: '0.8rem', fontSize: '1.05rem', color: '#556677' }}>
                Experience seamless stock market trading with our user-friendly platform,
                offering real-time data, advanced analytics, and swift execution to empower
                traders and investors alike.
              </p>
            </div>

            {/* Login / Register Card */}
            <div className="auth-card" style={{ maxWidth: '380px', padding: '2rem', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}>
              <h2 className="auth-title" style={{ fontSize: '1.7rem', fontWeight: '500', marginBottom: '1.5rem', textAlign: 'center', color: '#112233' }}>
                {isRegistering ? 'Register' : 'Login'}
              </h2>

              {error && <div className="alert alert-danger">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {isRegistering && (
                  <div className="form-group">
                    <div style={{ position: 'relative' }}>
                      <User size={18} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: '#a0aec0' }} />
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={{ paddingLeft: '2.5rem' }}
                      />
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: '#a0aec0' }} />
                    <input
                      type="email"
                      className="form-input"
                      placeholder="Email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <div style={{ position: 'relative' }}>
                    <Lock size={18} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: '#a0aec0' }} />
                    <input
                      type="password"
                      className="form-input"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ paddingLeft: '2.5rem' }}
                    />
                  </div>
                </div>

                <button type="submit" className="auth-btn" style={{ padding: '0.8rem', backgroundColor: '#006ac1', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.95rem', fontWeight: '700', cursor: 'pointer', transition: 'background-color 0.2s' }}>
                  {isRegistering ? 'Register' : 'Sign in'}
                </button>

                {!isRegistering && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.8rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
                    <span style={{ fontSize: '0.78rem', color: '#718096', textAlign: 'center', fontWeight: '600' }}>Or launch interactive preview:</span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <button 
                        type="button" 
                        onClick={() => handleLaunchDemo('user')}
                        style={{ padding: '0.55rem', backgroundColor: '#f0f4f9', color: '#0f62ac', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
                      >
                        <Play size={12} fill="#0f62ac" stroke="none" />
                        User Demo
                      </button>
                      <button 
                        type="button" 
                        onClick={() => handleLaunchDemo('admin')}
                        style={{ padding: '0.55rem', backgroundColor: '#f0f4f9', color: '#0f62ac', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
                      >
                        <Play size={12} fill="#0f62ac" stroke="none" />
                        Admin Demo
                      </button>
                    </div>
                  </div>
                )}
              </form>

              <div className="auth-footer" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.88rem', color: '#718096' }}>
                {isRegistering ? (
                  <>
                    Already registered? <span className="auth-link" onClick={() => { setIsRegistering(false); setError(''); }} style={{ color: '#006ac1', fontWeight: '600', cursor: 'pointer' }}>Login</span>
                  </>
                ) : (
                  <>
                    Not registered? <span className="auth-link" onClick={() => { setIsRegistering(true); setError(''); }} style={{ color: '#006ac1', fontWeight: '600', cursor: 'pointer' }}>Register</span>
                  </>
                )}
              </div>
            </div>
          </div>


          {/* Right Column: Isometric High-Fidelity Stock Climbing Illustration SVG */}
          <div className="landing-right" style={{ display: 'flex', justifyContent: 'center' }}>
            <svg viewBox="0 0 600 500" width="100%" height="auto" style={{ maxDirectives: '100%' }}>
              <defs>
                <linearGradient id="stairsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4fd1c5" />
                  <stop offset="100%" stopColor="#319795" />
                </linearGradient>
                <linearGradient id="chartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ecc94b" />
                  <stop offset="100%" stopColor="#d69e2e" />
                </linearGradient>
                <linearGradient id="mainBlue" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#4299e1" />
                  <stop offset="100%" stopColor="#2b6cb0" />
                </linearGradient>
                <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="2" dy="8" stdDeviation="6" floodOpacity="0.15" />
                </filter>
              </defs>

              {/* Background grids */}
              <g opacity="0.1" stroke="#4a5568" strokeWidth="1">
                <line x1="50" y1="50" x2="550" y2="50" />
                <line x1="50" y1="130" x2="550" y2="130" />
                <line x1="50" y1="210" x2="550" y2="210" />
                <line x1="50" y1="290" x2="550" y2="290" />
                <line x1="50" y1="370" x2="550" y2="370" />
                <line x1="50" y1="450" x2="550" y2="450" />
              </g>

              {/* 3D Isometric Chart Blocks (Staircase) */}
              {/* Step 1 */}
              <g filter="url(#shadow)" transform="translate(300, 390)">
                <path d="M0,0 L30,-15 L60,0 L30,15 Z" fill="#ebf8ff" />
                <path d="M0,0 L0,50 L30,65 L30,15 Z" fill="#bee3f8" />
                <path d="M30,15 L30,65 L60,50 L60,0 Z" fill="#90cdf4" />
              </g>

              {/* Step 2 */}
              <g filter="url(#shadow)" transform="translate(330, 310)">
                <path d="M0,0 L30,-15 L60,0 L30,15 Z" fill="#e6fffa" />
                <path d="M0,0 L0,110 L30,125 L30,15 Z" fill="#cbd5e0" />
                <path d="M30,15 L30,125 L60,110 L60,0 Z" fill="#319795" />
              </g>

              {/* Step 3 */}
              <g filter="url(#shadow)" transform="translate(360, 230)">
                <path d="M0,0 L30,-15 L60,0 L30,15 Z" fill="#feebc8" />
                <path d="M0,0 L0,170 L30,185 L30,15 Z" fill="#dd6b20" />
                <path d="M30,15 L30,185 L60,170 L60,0 Z" fill="#ecc94b" />
              </g>

              {/* Step 4 */}
              <g filter="url(#shadow)" transform="translate(390, 150)">
                <path d="M0,0 L30,-15 L60,0 L30,15 Z" fill="#ebf8ff" />
                <path d="M0,0 L0,230 L30,245 L30,15 Z" fill="#3182ce" />
                <path d="M30,15 L30,245 L60,230 L60,0 Z" fill="#4299e1" />
              </g>

              {/* Upward Arrow */}
              <path d="M280,420 Q330,360 380,240 T420,120" fill="none" stroke="#2b6cb0" strokeWidth="10" strokeLinecap="round" />
              <polygon points="420,105 432,130 405,123" fill="#2b6cb0" />

              {/* Stacks of Coins */}
              <g filter="url(#shadow)">
                {/* Coin stack 1 */}
                <ellipse cx="490" cy="380" rx="30" ry="12" fill="#d69e2e" />
                <ellipse cx="490" cy="372" rx="30" ry="12" fill="#ecc94b" />
                <ellipse cx="490" cy="364" rx="30" ry="12" fill="#f6e05e" />

                {/* Coin stack 2 */}
                <ellipse cx="530" cy="340" rx="30" ry="12" fill="#b7791f" />
                <ellipse cx="530" cy="332" rx="30" ry="12" fill="#ecc94b" />
                <ellipse cx="530" cy="324" rx="30" ry="12" fill="#f6e05e" />
                <ellipse cx="530" cy="316" rx="30" ry="12" fill="#fef08a" />
              </g>

              {/* People Figures (Stylized Vector) */}
              {/* Person climbing */}
              <g transform="translate(390, 110)">
                <circle cx="20" cy="-25" r="8" fill="#2d3748" />
                <path d="M12,-15 Q20,-10 28,-15 L25,15 L15,15 Z" fill="#319795" />
                <line x1="12" y1="-12" x2="2" y2="-5" stroke="#2d3748" strokeWidth="4" strokeLinecap="round" />
                <line x1="28" y1="-12" x2="38" y2="-5" stroke="#2d3748" strokeWidth="4" strokeLinecap="round" />
              </g>

              {/* Person standing at bottom */}
              <g transform="translate(310, 370)">
                <circle cx="20" cy="-25" r="8" fill="#2d3748" />
                <path d="M12,-15 Q20,-10 28,-15 L24,15 L16,15 Z" fill="#2b6cb0" />
                <line x1="15" y1="15" x2="12" y2="35" stroke="#2d3748" strokeWidth="4" />
                <line x1="25" y1="15" x2="28" y2="35" stroke="#2d3748" strokeWidth="4" />
              </g>

              {/* Coffee / Desk area */}
              <g transform="translate(420, 360)">
                {/* Desk */}
                <rect x="0" y="0" width="80" height="40" rx="4" fill="#cbd5e0" filter="url(#shadow)" />
                {/* Laptop */}
                <polygon points="20,-5 60,-5 55,0 25,0" fill="#4a5568" />
                <rect x="25" y="0" width="30" height="2" fill="#a0aec0" />
                {/* Coffee mug */}
                <cyan class="mug" />
                <rect x="10" y="10" width="8" height="12" rx="2" fill="#dd6b20" />
                {/* Person working */}
                <g transform="translate(45, -15)">
                  <circle cx="10" cy="-15" r="6" fill="#2d3748" />
                  <path d="M4,-8 Q10,-3 16,-8 L14,15 L6,15 Z" fill="#48bb78" />
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
