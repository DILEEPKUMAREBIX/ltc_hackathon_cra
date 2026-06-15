import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/client.js';
import { saveAuthSession } from '../auth/session.js';

export default function LoginPage({ onAuthenticated }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Password123!');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login({ username, password });
      const authData = {
        accessToken: response.data.access_token,
        user: response.data.user,
      };

      saveAuthSession(authData, rememberMe);
      onAuthenticated(authData);
      navigate('/', { replace: true });
    } catch (requestError) {
      const message = requestError?.response?.data?.detail || 'Invalid credentials';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="auth-card__eyebrow">Customer Risk Assessment</div>
        <h1>Sign in to continue</h1>
        <p className="subtitle">Use your credentials to access the dashboard and protected customer records.</p>

        {error && <div data-testid="login-error" className="banner banner-error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              data-testid="input-username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-row">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              data-testid="input-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <label className="remember-row">
            <input
              type="checkbox"
              data-testid="checkbox-remember-me"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            Remember this device
          </label>

          <button type="submit" data-testid="btn-login" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="auth-hint">
          Demo credentials: admin / Password123!
        </div>
      </section>
    </main>
  );
}