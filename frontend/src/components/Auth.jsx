import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { KeyRound, User, Eye, EyeOff, ClipboardList } from 'lucide-react';

export const Auth = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);

    if (username.trim().length < 3) {
      setLocalError('Username must be at least 3 characters.');
      return;
    }
    if (password.trim().length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (isLogin) {
        await login(username.trim(), password);
      } else {
        await register(username.trim(), password);
      }
    } catch (err) {
      setLocalError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Background Decorative Blobs */}
      <div className="blob-1"></div>
      <div className="blob-2"></div>

      <div className="auth-card glass">
        <div className="auth-header">
          <div className="auth-logo">
            <ClipboardList className="logo-icon animate-pulse" size={40} />
            <h2>Task<span>Flow</span></h2>
          </div>
          <p>{isLogin ? 'Manage your tasks with real-time sync' : 'Create an account to start tracking tasks'}</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {localError && <div className="auth-error">{localError}</div>}

          <div className="form-group">
            <label htmlFor="username">Username</label>
            <div className="input-wrapper">
              <User className="input-icon" size={18} />
              <input
                type="text"
                id="username"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <KeyRound className="input-icon" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={submitting}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit btn-primary" disabled={submitting}>
            {submitting ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          <span>{isLogin ? "Don't have an account?" : 'Already have an account?'}</span>
          <button
            type="button"
            className="toggle-auth-mode"
            onClick={() => {
              setIsLogin(!isLogin);
              setLocalError(null);
            }}
            disabled={submitting}
          >
            {isLogin ? 'Create Account' : 'Sign In instead'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
