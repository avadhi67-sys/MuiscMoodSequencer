import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';

export default function Sidebar({ onNavClick, variant = 'default' }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { currentSong, isPlaying } = usePlayer();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const firstLetter = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
  const avatarGradient = isAdmin
    ? 'linear-gradient(135deg, #e5a93c, #c28825)'
    : 'linear-gradient(135deg, #4da8da, #0077b6)';

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">♪</div>
        <div>
          <h2>
            Sonic<span>Flow</span>
          </h2>
          <small>
            {variant === 'admin' ? 'Studio Administration' : 'Music Intelligence'}
          </small>
        </div>
      </div>

      <nav className="navigation">
        <p className="nav-title">
          {variant === 'admin' ? 'Management' : 'Menu'}
        </p>

        {isAuthenticated && (
          <NavLink
            to={isAdmin ? '/admin-dashboard' : '/user-dashboard'}
            className={({ isActive }) =>
              `nav-item dynamic-dash-link${isActive ? ' active' : ''}`
            }
            onClick={onNavClick}
          >
            {isAdmin ? (
              <>
                <svg
                  className="nav-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#e5a93c"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                <span style={{ color: '#e5a93c', fontWeight: 600 }}>
                  Admin Dashboard
                </span>
              </>
            ) : (
              <>
                <svg
                  className="nav-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#4da8da"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polygon points="10 8 16 12 10 16 10 8" />
                </svg>
                <span style={{ color: '#4da8da', fontWeight: 600 }}>
                  User Dashboard
                </span>
              </>
            )}
          </NavLink>
        )}

        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          onClick={onNavClick}
        >
          <svg
            className="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          Home
        </NavLink>

        {isAdmin && variant === 'admin' && (
          <NavLink
            to="/user-dashboard"
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            onClick={onNavClick}
          >
            <svg
              className="nav-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polygon points="10 8 16 12 10 16 10 8" />
            </svg>
            User Dashboard View
          </NavLink>
        )}

        <NavLink
          to="/search"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          onClick={onNavClick}
        >
          <svg
            className="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          Search
        </NavLink>

        <p className="nav-title music-title">Your Music</p>
        <NavLink
          to="/library"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          onClick={onNavClick}
        >
          <svg
            className="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </svg>
          My Library
        </NavLink>

        <NavLink
          to="/artists"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          onClick={onNavClick}
        >
          <svg
            className="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m12 8-9.04 9.06a2.82 2.82 0 1 0 3.98 3.98L16 12" />
            <circle cx="17" cy="7" r="5" />
          </svg>
          My Artists
        </NavLink>

        {isAdmin && (
          <>
            <NavLink
              to="/add-song"
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              onClick={onNavClick}
            >
              <svg
                className="nav-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v8M8 12h8" />
              </svg>
              Add Song
            </NavLink>

            <NavLink
              to="/add-artist"
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              onClick={onNavClick}
            >
              <svg
                className="nav-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" />
                <line x1="22" y1="11" x2="16" y2="11" />
              </svg>
              Add Artist
            </NavLink>
          </>
        )}

        <p className="nav-title music-title">SonicFlow</p>
        <NavLink
          to="/sequencer"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          onClick={onNavClick}
        >
          <svg
            className="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2v20M17 5v14M22 8v8M7 5v14M2 8v8" />
          </svg>
          Mood Flow
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        {variant !== 'admin' && variant !== 'user' && (
          <div className="sidebar-player">
            <div className="mini-cover">♪</div>
            <div className="mini-info">
              <strong>{currentSong ? currentSong.title : 'Your Flow'}</strong>
              <span>
                {currentSong
                  ? isPlaying
                    ? `Playing • ${currentSong.artist}`
                    : `Paused • ${currentSong.artist}`
                  : 'Ready to sequence'}
              </span>
            </div>
            <div className="mini-wave">≋</div>
          </div>
        )}

        {isAuthenticated && (
          <div className="sidebar-account" style={{ display: 'flex' }}>
            <div
              className="account-avatar"
              id="sidebarAvatar"
              style={{ background: avatarGradient }}
            >
              {firstLetter}
            </div>
            <div className="account-details">
              <strong id="sidebarName">{user?.name || 'User'}</strong>
              <span
                style={{
                  color: isAdmin ? '#e5a93c' : '#4da8da',
                  fontWeight: 600,
                }}
              >
                {isAdmin ? '👑 Admin' : '🎧 Listener'}
              </span>
            </div>
            <button
              type="button"
              id="logoutButton"
              className="logout-button"
              title="Log out"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
