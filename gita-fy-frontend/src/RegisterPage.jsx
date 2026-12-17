import { useState } from 'react';
import { registerDemoProfile } from './demoAuth';

function RegisterPage({ onRegisterSuccess, onNavigate }) {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    setFormData((previous) => ({ ...previous, [event.target.name]: event.target.value }));
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    try {
      const result = registerDemoProfile(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      onRegisterSuccess(result.profile);
    } catch {
      setError('The profile could not be saved. Check browser storage and try again.');
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-visual" aria-label="Gita-Fy introduction">
        <div className="auth-cosmos" />
        <span className="auth-brand"><span className="brand-om" aria-hidden="true">ॐ</span>Gita-Fy</span>
        <div className="auth-visual-copy">
          <p className="eyebrow">A moment of reflection</p>
          <h1>Make space for wisdom.</h1>
          <p>Create a temporary profile stored only in this browser.</p>
        </div>
        <span className="auth-orbit-om" aria-hidden="true">ॐ</span>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-heading">
            <p className="eyebrow">Your journey begins here</p>
            <h2>Create a demo profile</h2>
            <p>No account details are sent to a server.</p>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <form onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="register-username">Username</label>
            <input
              className="auth-input"
              type="text"
              id="register-username"
              name="username"
              autoComplete="name"
              value={formData.username}
              onChange={handleChange}
              maxLength={60}
              required
            />
            <label className="field-label" htmlFor="register-email">Email address</label>
            <input
              className="auth-input"
              type="email"
              id="register-email"
              name="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <label className="field-label" htmlFor="register-password">Password</label>
            <div className="password-field">
              <input
                className="auth-input"
                type={showPassword ? 'text' : 'password'}
                id="register-password"
                name="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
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
            <button className="button button-gold auth-submit" type="submit">Create local profile</button>
          </form>
          <p className="auth-storage-note">Your temporary profile and password stay in browser storage only.</p>
          <p className="auth-switch">
            Already have a profile?{' '}
            <button className="text-button" type="button" onClick={() => onNavigate('login')}>Log in</button>
          </p>
          <p className="auth-demo-disclosure">
            Demo Mode — Your account exists only in this browser. No real account or backend service is connected.
          </p>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;
