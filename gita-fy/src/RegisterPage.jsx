import { useState } from 'react';
import { registerDemoProfile } from './demoAuth';
import './LoginPage.css';

function RegisterPage({ onRegisterSuccess, onNavigate }) {
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setFormData((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const result = registerDemoProfile(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      onRegisterSuccess(result.profile);
    } catch {
      setError('The profile could not be saved. Please check that browser storage is enabled and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page-wrapper">
      <div className="login-image-panel" role="img" aria-label="Krishna in a peaceful setting" />
      <section className="login-form-panel">
        <div className="login-container">
          <div className="login-logo">
            <span className="auth-lotus" aria-hidden="true">ॐ</span>
            <h1>Create a demo profile</h1>
            <p>Your profile is saved only in this browser.</p>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="register-username">Username</label>
              <input
                type="text"
                id="register-username"
                name="username"
                autoComplete="name"
                value={formData.username}
                onChange={handleChange}
                maxLength={60}
                required
              />
            </div>
            <div className="input-group">
              <label htmlFor="register-email">Email address</label>
              <input
                type="email"
                id="register-email"
                name="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="input-group">
              <label htmlFor="register-password">Password</label>
              <input
                type="password"
                id="register-password"
                name="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>
            <button type="submit" className="login-button" disabled={isSubmitting}>
              {isSubmitting ? 'Saving profile…' : 'Create profile'}
            </button>
          </form>
          <p className="browser-storage-note">This temporary account and password stay in local browser storage. Nothing is sent to a server.</p>
          <p className="navigation-link">
            Already have a profile?{' '}
            <button className="link-button" onClick={() => onNavigate('login')}>Log in</button>
          </p>
          <p className="demo-notice">
            Demo Mode — This application uses predefined data and browser storage. No real account or backend service is connected.
          </p>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;
