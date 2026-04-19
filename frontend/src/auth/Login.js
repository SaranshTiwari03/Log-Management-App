import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { login as loginUser, signup as signupUser, googleLogin } from '../services/authService';

function Login({ onAuthSuccess }) {
  // State for form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignup, setIsSignup] = useState(false); // Toggle between login and signup
  const [showPassword, setShowPassword] = useState(false); // Password visibility toggle
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleAvailable, setGoogleAvailable] = useState(false); // Check if Google OAuth is configured

  // Check if Google OAuth is available on component mount
  useEffect(() => {
    const checkGoogle = async () => {
      try {
        const response = await axios.get('http://localhost:8000/auth/google/available');
        setGoogleAvailable(response.data.available);
      } catch (error) {
        setGoogleAvailable(false);
      }
    };
    checkGoogle();
  }, []);

  // Validate form inputs
  const validateForm = () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address.');
      return false;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return false;
    }
    if (isSignup && !name.trim()) {
      setError('Name is required.');
      return false;
    }
    return true;
  };

  // Handle form submission for login/signup
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateForm()) return;

    setLoading(true);
    try {
      const user = isSignup
        ? await signupUser({ email, password, name })
        : await loginUser({ email, password });

      onAuthSuccess(user);
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Google OAuth login
  const handleGoogleLogin = () => {
    window.location.href = 'http://localhost:8000/auth/google';
  };

  return (
    <div className="auth-screen">
      <div className="card auth-card">
        <h2 className="auth-title">{isSignup ? 'Sign Up' : 'Log In'}</h2>
        <p className="auth-description">
          {isSignup
            ? 'Create an account to manage log access.'
            : 'Log in to query system logs.'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <label className="filter-label" htmlFor="auth-name">
              Name
            </label>
          )}
          {isSignup && (
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="filter-input"
              autoComplete="name"
              required
            />
          )}

          <label className="filter-label" htmlFor="auth-email">
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="filter-input"
            autoComplete="email"
            required
          />

          <label className="filter-label" htmlFor="auth-password">
            Password
          </label>
          <div className="password-input-container">
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="filter-input"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {isSignup && (
            <p style={{ marginTop: '0', color: '#6b7280', fontSize: '14px' }}>
              New accounts are created as <strong>viewer</strong> by default. Role changes are managed by admins.
            </p>
          )}

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Working...' : isSignup ? 'Sign Up' : 'Log In'}
          </button>
        </form>

        {googleAvailable && (
          <>
            <div className="auth-divider">
              <span>or</span>
            </div>

            <button
              type="button"
              className="google-login-btn"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <img src="https://developers.google.com/identity/images/g-logo.png" alt="Google" />
              Continue with Google
            </button>
            <p style={{ marginTop: '8px', color: '#6b7280', fontSize: '12px', textAlign: 'center' }}>
              Note: Google login requires Google OAuth client ID and secret configured in the backend.
            </p>
          </>
        )}

        <button
          type="button"
          className="btn btn-secondary auth-toggle-btn"
          onClick={() => {
            setIsSignup(!isSignup);
            setError('');
          }}
        >
          {isSignup ? 'Have an account? Log in' : 'Need an account? Sign up'}
        </button>
      </div>
    </div>
  );
}

export default Login;
