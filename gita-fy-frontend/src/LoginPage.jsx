import { useState } from 'react';
import { authenticateDemoUser, DEMO_CREDENTIALS } from './demoAuth';
import './LoginPage.css';

function LoginPage({ onLogin, onNavigate }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setFormData((previous) => ({ ...previous, [event.target.name]: event.target.value }));
    setError('');
  };

  const useDemoAccount = () => {
    setFormData(DEMO_CREDENTIALS);
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    try {
      const profile = authenticateDemoUser(formData.email, formData.password, remember);
      if (!profile) {
        setError('Those details do not match a demo profile. Please try again.');
        return;
      }
      onLogin(profile);
    } catch {
      setError('Browser storage is unavailable or invalid. Enable local storage and try again.');
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-visual" aria-label="Gita-Fy introduction">
        <div className="auth-cosmos" />
        <div className="auth-brand">
          <span className="brand-om" aria-hidden="true">ॐ</span>
          <span>Gita-Fy</span>
        </div>
        <div className="auth-visual-copy">
          <p className="eyebrow">Ancient wisdom. A new perspective.</p>
          <h1>Find your inner clarity.</h1>
          <p>Enter a quieter space to reflect, reconnect, and explore timeless teachings.</p>
        </div>
        <span className="auth-orbit-om" aria-hidden="true">ॐ</span>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-heading">
            <p className="eyebrow">Welcome back</p>
            <h2>Begin your journey</h2>
            <p>Sign in to explore predefined Bhagavad Gita wisdom.</p>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <form onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="auth-email">Email address</label>
            <input
              className="auth-input"
              type="email"
              id="auth-email"
              name="email"
              autoComplete="username"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label className="field-label" htmlFor="auth-password">Password</label>
            <div className="password-field">
              <input
                className="auth-input"
                type={showPassword ? 'text' : 'password'}
                id="auth-password"
                name="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                className="show-password-button"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <label className="remember-row">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span>Remember this demo session on this browser</span>
            </label>

            <button className="button button-gold auth-submit" type="submit">Log in</button>
          </form>

          <div className="credential-panel">
            <div>
              <strong>Recruiter demo credentials</strong>
              <button type="button" className="text-button" onClick={useDemoAccount}>Use Demo Account</button>
            </div>
            <p>Email <code>{DEMO_CREDENTIALS.email}</code></p>
            <p>Password <code>{DEMO_CREDENTIALS.password}</code></p>
          </div>

          <p className="auth-switch">
            New to Gita-Fy?{' '}
            <button className="text-button" type="button" onClick={() => onNavigate('register')}>Create a local profile</button>
          </p>
          <p className="auth-demo-disclosure">
            Demo Mode — Your account exists only in this browser. No real account or backend service is connected.
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
