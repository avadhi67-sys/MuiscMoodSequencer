import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const redirectParam = searchParams.get('redirect');
  const msgParam = searchParams.get('msg');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('user');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (msgParam === 'login_required' || redirectParam) {
      setMessage({
        text: '✦ Please log in or sign up first to access this feature.',
        type: 'error',
      });
    }
  }, [msgParam, redirectParam]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setMessage({ text: 'Please fill in all fields.', type: 'error' });
      return;
    }

    if (password.length < 6) {
      setMessage({
        text: 'Password must be at least 6 characters long.',
        type: 'error',
      });
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ text: 'Passwords do not match.', type: 'error' });
      return;
    }

    setLoading(true);
    setMessage({
      text: 'Creating your SonicFlow account in MongoDB...',
      type: '',
    });

    try {
      const createdUser = await register({
        name: cleanName,
        email: cleanEmail,
        password,
        role,
      });

      setMessage({
        text: `Account created as ${
          createdUser.role === 'admin' ? 'Studio Admin' : 'Listener'
        }! Redirecting...`,
        type: 'success',
      });

      setTimeout(() => {
        if (redirectParam) {
          navigate(redirectParam);
        } else if (createdUser.role === 'admin') {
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

  const loginHref = redirectParam
    ? `/login?redirect=${encodeURIComponent(redirectParam)}`
    : '/login';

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
          <p className="eyebrow">✦ ACOUSTIC INTELLIGENCE</p>
          <h1>
            Let your music
            <span>move with you.</span>
          </h1>
          <p>
            Engineered for continuous emotional momentum. Map BPM curves,
            harmonic keys, and energy levels for seamless transitions.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <span className="feature-bullet">✦</span>
              <div>
                <strong>Harmonic Camelot Key Mapping</strong>
                <small>Eliminates pitch clashes across track transitions</small>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="feature-bullet">⚡</span>
              <div>
                <strong>Energy & BPM Trajectory</strong>
                <small>Smooth tempo pacing without abrupt energy shocks</small>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="feature-bullet">🎛️</span>
              <div>
                <strong>Smart Shuffle & Mood Matrix</strong>
                <small>Curate flows tailored to your current focus state</small>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-footer-badges">
          <span className="auth-badge">✦ 100% Harmonic Flow</span>
          <span className="auth-badge">⚡ Live Energy Scoring</span>
          <span className="auth-badge">♫ Studio Grade</span>
        </div>
      </section>

      <section className="auth-right">
        <div className="auth-content">
          <p className="eyebrow">WELCOME TO SONICFLOW</p>
          <h1>Create your account.</h1>
          <p className="auth-subtitle">
            Start building your personalized music experience.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="signupName">Your name</label>
              <input
                type="text"
                id="signupName"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signupEmail">Email address</label>
              <input
                type="email"
                id="signupEmail"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signupPassword">Password</label>
              <input
                type="password"
                id="signupPassword"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm password</label>
              <input
                type="password"
                id="confirmPassword"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Account Type / Role</label>
              <div className="role-selector-grid">
                <div
                  className={`role-card${role === 'user' ? ' active' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setRole('user')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setRole('user');
                    }
                  }}
                >
                  <span className="role-badge">✓ Active</span>
                  <div className="role-card-icon">🎧</div>
                  <div className="role-card-text">
                    <div className="role-card-title">Listener (User)</div>
                    <div className="role-card-desc">
                      Search music, filter moods & stream audio
                    </div>
                  </div>
                </div>

                <div
                  className={`role-card${role === 'admin' ? ' active' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setRole('admin')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setRole('admin');
                    }
                  }}
                >
                  <span className="role-badge">✓ Active</span>
                  <div className="role-card-icon">👑</div>
                  <div className="role-card-text">
                    <div className="role-card-title">Studio Admin</div>
                    <div className="role-card-desc">
                      Add, edit, delete songs & view analytics
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              className={`auth-message ${message.type}`}
              style={{ display: message.text ? 'block' : 'none' }}
            >
              {message.text}
            </div>

            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create My Account'}
              <span>→</span>
            </button>
          </form>

          <div className="auth-divider">
            <span>ALREADY PART OF THE FLOW?</span>
          </div>

          <p className="auth-switch">
            Already have an account? <Link to={loginHref}>Login</Link>
          </p>

          <Link to="/" className="back-home">
            ← Back to SonicFlow
          </Link>
        </div>
      </section>
    </main>
  );
}
