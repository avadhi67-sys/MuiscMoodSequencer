import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TOPBAR_QUOTES = [
  { text: 'Where words fail, music speaks.', author: 'Hans Christian Andersen' },
  { text: 'Music is the shorthand of emotion.', author: 'Leo Tolstoy' },
  { text: 'Without music, life would be a mistake.', author: 'Friedrich Nietzsche' },
  { text: 'Music expresses that which cannot be put into words.', author: 'Victor Hugo' },
  { text: 'One good thing about music, when it hits you, you feel no pain.', author: 'Bob Marley' },
  { text: 'Music gives a soul to the universe and wings to the mind.', author: 'Plato' },
  { text: 'Let your emotions shape your harmonic flow.', author: 'SonicFlow' },
  { text: 'Music is the soundtrack of our lives.', author: 'Dick Clark' },
];

export default function Topbar({
  showQuotes = false,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search your music...',
  onToggleSidebar,
  toggleIcon = '☰',
  roleBadge = null,
}) {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quotePhase, setQuotePhase] = useState('idle'); // 'idle' | 'out' | 'in'
  const [localSearch, setLocalSearch] = useState('');

  useEffect(() => {
    if (!showQuotes) return;
    const interval = setInterval(() => {
      setQuotePhase('out');
      setTimeout(() => {
        setQuoteIdx((prev) => (prev + 1) % TOPBAR_QUOTES.length);
        setQuotePhase('in');
        requestAnimationFrame(() => {
          setTimeout(() => setQuotePhase('idle'), 20);
        });
      }, 300);
    }, 3000);

    return () => clearInterval(interval);
  }, [showQuotes]);

  const quote = TOPBAR_QUOTES[quoteIdx];
  const firstLetter = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
  const avatarGradient = isAdmin
    ? 'linear-gradient(135deg, #e5a93c, #c28825)'
    : 'linear-gradient(135deg, #4da8da, #0077b6)';

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !onSearchChange && localSearch.trim()) {
      navigate(`/search?q=${encodeURIComponent(localSearch.trim())}`);
    }
  };

  return (
    <header className="topbar">
      <button
        type="button"
        className="sidebar-toggle-btn"
        title="Toggle Sidebar"
        onClick={onToggleSidebar}
      >
        <span>{toggleIcon}</span>
      </button>

      <div className="mobile-brand">
        Sonic<span>Flow</span>
      </div>

      {showQuotes ? (
        <div className="topbar-quote-wrapper">
          <span className="quote-sparkle">✦</span>
          <div
            className={`topbar-quote-content${
              quotePhase === 'out'
                ? ' quote-fade-out'
                : quotePhase === 'in'
                ? ' quote-slide-in'
                : ''
            }`}
          >
            <span className="topbar-quote">"{quote.text}"</span>
            <span className="quote-author">— {quote.author}</span>
          </div>
        </div>
      ) : onSearchChange !== null ? (
        <div className="search-box">
          <span>⌕</span>
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchValue !== undefined ? searchValue : localSearch}
            onChange={(e) => {
              if (onSearchChange) {
                onSearchChange(e.target.value);
              } else {
                setLocalSearch(e.target.value);
              }
            }}
            onKeyDown={handleKeyDown}
          />
        </div>
      ) : null}

      <div className="topbar-actions">
        {roleBadge}
        {isAuthenticated ? (
          <div className="profile" style={{ display: 'flex' }}>
            <div
              className="profile-avatar"
              title={`${user?.name || 'User'} • ${(user?.role || 'user').toUpperCase()}`}
              style={{ background: avatarGradient }}
            >
              {firstLetter}
            </div>
          </div>
        ) : (
          <div className="topbar-auth">
            <Link to="/login" className="topbar-auth-btn topbar-auth-login">
              Log In
            </Link>
            <Link to="/signup" className="topbar-auth-btn topbar-auth-signup">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
