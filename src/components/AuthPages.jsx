import React, { useState } from 'react';
import './Auth.css';
import { useNavigate } from 'react-router-dom';
import { login, register, forgotPassword } from '../api/api';

export default function AuthPages() {
  const [currentView, setCurrentView] = useState('login');
  const navigate = useNavigate();

  // ── Shared field state ────────────────────────────────────
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');

  // ── UI state ──────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  // Reset feedback when switching views
  const switchView = (view) => {
    setError('');
    setSuccess('');
    setName('');
    setEmail('');
    setPassword('');
    setCurrentView(view);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (currentView === 'login') {
        await login(email, password);
        navigate('/dashboard');

      } else if (currentView === 'register') {
        await register(name, email, password);
        navigate('/onboarding');

      } else if (currentView === 'forgot') {
        const res = await forgotPassword(email);
        // Always shows the server's vague message to prevent email enumeration
        setSuccess(res.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-grid-pattern auth-wrapper">
      <div className="glass-panel auth-card">
        <div className="auth-glow"></div>

        {/* Inline error / success banners */}
        {error && (
          <div className="auth-alert auth-alert-error">
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>error</span>
            {error}
          </div>
        )}
        {success && (
          <div className="auth-alert auth-alert-success">
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check_circle</span>
            {success}
          </div>
        )}

        {/* ── LOGIN VIEW ────────────────────────────────── */}
        {currentView === 'login' && (
          <>
            <div className="auth-header">
              <h1>Welcome Back</h1>
              <p>Sign in to continue your interview prep.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Email Address</label>
                <div className="input-wrapper">
                  <span className="material-symbols-outlined">mail</span>
                  <input
                    type="email"
                    className="auth-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="input-wrapper">
                  <span className="material-symbols-outlined">lock</span>
                  <input
                    type="password"
                    className="auth-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="auth-options">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--on-surface-variant)', cursor: 'pointer' }}>
                  <input type="checkbox" style={{ accentColor: 'var(--primary)' }} /> Remember me
                </label>
                <button type="button" className="auth-link" onClick={() => switchView('forgot')}>
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            <div className="auth-footer">
              Don't have an account?{' '}
              <button className="auth-link" onClick={() => switchView('register')}>Sign up</button>
            </div>
          </>
        )}

        {/* ── REGISTER VIEW ─────────────────────────────── */}
        {currentView === 'register' && (
          <>
            <div className="auth-header">
              <h1>Create Account</h1>
              <p>Start your journey to mastering interviews.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <div className="input-wrapper">
                  <span className="material-symbols-outlined">person</span>
                  <input
                    type="text"
                    className="auth-input"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <div className="input-wrapper">
                  <span className="material-symbols-outlined">mail</span>
                  <input
                    type="email"
                    className="auth-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="input-wrapper">
                  <span className="material-symbols-outlined">lock</span>
                  <input
                    type="password"
                    className="auth-input"
                    placeholder="Create a strong password (min 8 chars)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Creating account…' : 'Create Account'}
              </button>
            </form>

            <div className="auth-footer">
              Already have an account?{' '}
              <button className="auth-link" onClick={() => switchView('login')}>Sign in</button>
            </div>
          </>
        )}

        {/* ── FORGOT PASSWORD VIEW ──────────────────────── */}
        {currentView === 'forgot' && (
          <>
            <div className="auth-header">
              <h1>Reset Password</h1>
              <p>Enter your email and we'll send you a reset link.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Email Address</label>
                <div className="input-wrapper">
                  <span className="material-symbols-outlined">mail</span>
                  <input
                    type="email"
                    className="auth-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Sending…' : 'Send Reset Link'}
              </button>
            </form>

            <div className="auth-footer">
              Remember your password?{' '}
              <button className="auth-link" onClick={() => switchView('login')}>Back to login</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}