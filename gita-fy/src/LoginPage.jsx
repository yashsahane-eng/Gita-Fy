import { useState } from 'react';
import { authenticateDemoUser, DEMO_CREDENTIALS } from './demoAuth';
import './LoginPage.css';

function LoginPage({ onLogin, onNavigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    try {
      const profile = authenticateDemoUser(email, password);
      if (!profile) {
        setError('Incorrect email or password. Check your details or use the demo credentials below.');
        return;
      }
      onLogin(profile);
    } catch {
      setError('Browser storage is unavailable or invalid. Please enable local storage and try again.');
    }
  };

  return (
    <main className="login-page-wrapper">
      <div className="login-image-panel" role="img" aria-label="Krishna in a peaceful setting" />
      <section className="login-form-panel">
        <div className="login-container">
          <div className="login-logo">
            <span className="auth-lotus" aria-hidden="true">ॐ</span>
            <h1>Welcome to Gita-Fy</h1>
            <p>Find a little clarity in timeless wisdom.</p>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="login-email">Email address</label>
              <input
                type="email"
                id="login-email"
                name="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label htmlFor="login-password">Password</label>
              <input
                type="password"
                id="login-password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            <button type="submit" className="login-button">Log in</button>
          </form>
          <aside className="demo-credentials" aria-label="Demo login credentials">
            <strong>Try the demo account</strong>
            <span>Email: <code>{DEMO_CREDENTIALS.email}</code></span>
            <span>Password: <code>{DEMO_CREDENTIALS.password}</code></span>
          </aside>
          <p className="navigation-link">
            New here?{' '}
            <button className="link-button" onClick={() => onNavigate('register')}>Create a local demo profile</button>
          </p>
          <p className="demo-notice">
            Demo Mode — This application uses predefined data and browser storage. No real account or backend service is connected.
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
