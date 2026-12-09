import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const redirectParam = searchParams.get('redirect');
  const msgParam = searchParams.get('msg');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedDemoRole, setSelectedDemoRole] = useState(null);
  const [flashRole, setFlashRole] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (msgParam === 'login_required' || redirectParam) {
      setMessage({
        text: '✦ Please log in or sign up first to access this feature.',
        type: 'error',
      });
    } else if (msgParam === 'admin_required') {
      setMessage({
        text: '⚠️ Administrator access is required for that action.',
        type: 'error',
      });
    }
  }, [msgParam, redirectParam]);

  const handleQuickFill = (role) => {
    setSelectedDemoRole(role);
    setFlashRole(role);
    if (role === 'admin') {
      setEmail('admin@sonicflow.com');
      setPassword('admin123');
    } else {
      setEmail('user@sonicflow.com');
      setPassword('user123');
    }
    setTimeout(() => setFlashRole(null), 600);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setMessage({
        text: 'Please enter both email and password.',
        type: 'error',
      });
      return;
    }

    setLoading(true);
    setMessage({
      text: 'Verifying credentials with database...',
      type: '',
    });

    try {
      const loggedUser = await login(cleanEmail, password);
      setMessage({
        text: `Welcome back, ${loggedUser.name} (${loggedUser.role.toUpperCase()})! Redirecting...`,
        type: 'success',
      });

      setTimeout(() => {
        if (redirectParam) {
          navigate(redirectParam);
        } else if (loggedUser.role === 'admin') {
          navigate('/admin-dashboard');
        } else {
          navigate('/user-dashboard');
        }
      }, 600);
    } catch (err) {
      setMessage({
        text: err.message || 'Connection error. Make sure server is running.',
        type: 'error',
      });
      setLoading(false);
    }
  };

  const flashStyle = flashRole
    ? {
        transition: 'border-color 0.25s ease, box-shadow 0.25s ease',
        borderColor: flashRole === 'admin' ? '#ff4d6d' : '#00d2ff',
        boxShadow:
          flashRole === 'admin'
            ? '0 0 0 3px rgba(255, 77, 109, 0.3)'
            : '0 0 0 3px rgba(0, 210, 255, 0.3)',
      }
    : undefined;

  const signupHref = redirectParam
    ? `/signup?redirect=${encodeURIComponent(redirectParam)}`
    : '/signup';

  return (
    <main className="auth-page">
      <section className="auth-left">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>SonicFlow</h2>
            <span>Mood Music Sequencer</span>
          </div>
        </div>

        <div className="auth-intro">
          <p className="eyebrow">✦ WELCOME BACK</p>
          <h1>
            Your music.
            <span>Your flow.</span>
          </h1>
          <p>
            Step back into your studio. Seamlessly pick up your harmonic mood
            sequences, curated libraries, and custom playlist trajectories.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <span className="feature-bullet">♫</span>
              <div>
                <strong>Curated Soundtracks</strong>
                <small>Pick up right where your last sequence left off</small>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="feature-bullet">✦</span>
              <div>
                <strong>Harmonic Matrix Engine</strong>
                <small>Instant acoustic compatibility breakdown</small>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-footer-badges">
          <span className="auth-badge">✦ Instant Access</span>
          <span className="auth-badge">● Engine Ready</span>
        </div>
      </section>

      <section className="auth-right">
        <div className="auth-content">
          <p className="eyebrow">WELCOME TO SONICFLOW</p>
          <h1>Welcome back.</h1>
          <p className="auth-subtitle">
            Login to continue your personalized music experience.
          </p>

          <div className="demo-login-box">
            <div className="demo-login-header">
              <span className="demo-header-label">
                ✦ EVALUATION QUICK DEMO LOGINS:
              </span>
              <span
                className={`demo-active-pill${
                  selectedDemoRole ? ` ${selectedDemoRole}` : ''
                }`}
              >
                {selectedDemoRole === 'admin'
                  ? '✓ Admin Selected'
                  : selectedDemoRole === 'user'
                  ? '✓ User Selected'
                  : 'Tap a role to test'}
              </span>
            </div>
            <div className="demo-btn-group">
              <button
                type="button"
                className={`demo-fill-btn admin${
                  selectedDemoRole === 'admin' ? ' active' : ''
                }`}
                onClick={() => handleQuickFill('admin')}
              >
                <span className="btn-check">✓</span>
                <span className="btn-label">👑 Fill Admin</span>
              </button>
              <button
                type="button"
                className={`demo-fill-btn user${
                  selectedDemoRole === 'user' ? ' active' : ''
                }`}
                onClick={() => handleQuickFill('user')}
              >
                <span className="btn-check">✓</span>
                <span className="btn-label">🎧 Fill User</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="loginEmail">Email address</label>
              <input
                type="email"
                id="loginEmail"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={flashStyle}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="loginPassword">Password</label>
              <input
                type="password"
                id="loginPassword"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={flashStyle}
                required
              />
            </div>

            <div
              className={`auth-message ${message.type}`}
              style={{ display: message.text ? 'block' : 'none' }}
            >
              {message.text}
            </div>

            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Logging in...' : 'Login to SonicFlow'}
              <span>→</span>
            </button>
          </form>

          <div className="auth-divider">
            <span>NEW TO THE FLOW?</span>
          </div>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to={signupHref}>Create one</Link>
          </p>

          <Link to="/" className="back-home">
            ← Back to SonicFlow
          </Link>
        </div>
      </section>
    </main>
  );
}
