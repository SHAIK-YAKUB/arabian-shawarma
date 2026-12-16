import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, User, Eye, EyeOff, AlertCircle, ArrowLeft, Info } from 'lucide-react';
import { useOwnerAuth } from '../context/OwnerAuthContext';

export default function OwnerLoginPage() {
  const { loginOwner } = useOwnerAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await loginOwner({ username, password });
    } catch (err) {
      setError(err.message || 'Owner authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="container section-spacing"
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        paddingBlock: '2rem',
      }}
    >
      <div className="surface-card" style={{ width: '100%', maxWidth: '460px', padding: '2rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <span className="badge badge-flame">
            <ShieldCheck size={14} />
            Protected Owner Portal
          </span>
          <Link
            to="/"
            className="btn btn-ghost"
            style={{ padding: '0.4rem 0.7rem', fontSize: '0.82rem' }}
          >
            <ArrowLeft size={15} />
            <span>Storefront</span>
          </Link>
        </div>

        <h1 className="display-heading" style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>
          Owner Sign In
        </h1>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          Authenticated via Spring Security &amp; JWT (<code>ROLE_ADMIN</code>). Guest customers do
          not need an account to order.
        </p>

        <div className="notice-banner" style={{ marginBottom: '1.35rem' }}>
          <Info size={17} />
          <span>
            Requires the Spring Boot backend API and a provisioned owner account in MySQL{' '}
            <code>admin_users</code>.
          </span>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <label className="custom-label" htmlFor="owner-username">
              Owner Username
            </label>
            <div style={{ position: 'relative' }}>
              <User
                size={16}
                style={{
                  position: 'absolute',
                  left: '0.9rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                id="owner-username"
                type="text"
                required
                className="input-field"
                style={{ paddingLeft: '2.5rem' }}
                placeholder="Enter owner username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="custom-label" htmlFor="owner-password">
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{
                  position: 'absolute',
                  left: '0.9rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                id="owner-password"
                type={showPassword ? 'text' : 'password'}
                required
                className="input-field"
                style={{ paddingLeft: '2.5rem', paddingRight: '2.6rem' }}
                placeholder="Enter owner password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                style={{
                  position: 'absolute',
                  right: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="field-error-text" role="alert" style={{ marginTop: 0 }}>
              <AlertCircle size={15} />
              <span>{error}</span>
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn btn-primary">
            {submitting ? 'Authenticating...' : 'Sign In to Owner Portal'}
          </button>
        </form>
      </div>
    </div>
  );
}
