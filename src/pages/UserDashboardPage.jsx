import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { fetchSongsApi } from '../utils/api';
import { getSongCoverImage } from '../utils/musicHelpers';
import '../styles/user-dashboard.css';

const MOOD_PILLS = [
  { mood: 'all', label: 'All Moods', icon: '✦' },
  { mood: 'Energetic', label: 'Energetic', icon: '⚡' },
  { mood: 'Calm', label: 'Calm', icon: '🌿' },
  { mood: 'Happy', label: 'Happy', icon: '☀️' },
  { mood: 'Romantic', label: 'Romantic', icon: '🌹' },
  { mood: 'Dreamy', label: 'Dreamy', icon: '🌙' },
  { mood: 'Chill', label: 'Chill', icon: '🌊' },
];

export default function UserDashboardPage() {
  const { user } = useAuth();
  const { playSong, setSongList } = usePlayer();

  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeMood, setActiveMood] = useState('all');

  useEffect(() => {
    let mounted = true;
    fetchSongsApi()
      .then((data) => {
        if (!mounted) return;
        setSongs(data);
        setSongList(data);
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [setSongList]);

  const filteredSongs = useMemo(() => {
    const q = search.toLowerCase().trim();
    return songs.filter((song) => {
      const matchQuery =
        !q ||
        (song.title && song.title.toLowerCase().includes(q)) ||
        (song.artist && song.artist.toLowerCase().includes(q)) ||
        (song.mood && song.mood.toLowerCase().includes(q));
      const matchMood =
        activeMood === 'all' ||
        (song.mood && song.mood.toLowerCase() === activeMood.toLowerCase());
      return matchQuery && matchMood;
    });
  }, [songs, search, activeMood]);

  const roleBadge = (
    <span
      className="role-pill user"
      style={{
        background: 'rgba(77, 168, 218, 0.16)',
        border: '1px solid rgba(77, 168, 218, 0.4)',
        color: '#4da8da',
        padding: '4px 12px',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 600,
      }}
    >
      🎧 Listener Mode
    </span>
  );

  return (
    <Layout
      sidebarVariant="user"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search tracks by title, artist, mood..."
      roleBadge={roleBadge}
      showPlayer
      playerDefaultTitle="SonicFlow Player"
      playerDefaultArtist="Select a track to start listening"
    >
      <section className="user-hero">
        <div className="user-hero-glow" />
        <div className="user-hero-content">
          <div className="user-hero-badge">
            <span>✦</span> ACOUSTIC INTELLIGENCE SUITE
          </div>
          <h1>
            Welcome back, <span>{user?.name || 'Music Lover'}</span>.
          </h1>
          <p>
            Browse your synchronized catalog from MongoDB. Filter by mood,
            listen to curated acoustic tracks, or generate uninterrupted
            playlist flows with the Harmonic Sequencer.
          </p>
          <div className="user-hero-actions">
            <Link
              to="/sequencer"
              className="primary-button"
              style={{ textDecoration: 'none' }}
            >
              <span>🎛️</span> Launch Mood Flow
            </Link>
            <Link
              to="/library"
              className="secondary-button"
              style={{ textDecoration: 'none' }}
            >
              <span>◈</span> 3D Cover Flow View
            </Link>
          </div>
        </div>
      </section>

      <section className="mood-filter-section">
        <div className="mood-filter-pills">
          {MOOD_PILLS.map((pill) => (
            <button
              key={pill.mood}
              type="button"
              className={`mood-pill-btn${
                activeMood === pill.mood ? ' active' : ''
              }`}
              onClick={() => setActiveMood(pill.mood)}
            >
              <span>{pill.icon}</span>{' '}
              {pill.mood === 'all'
                ? `All Moods (${songs.length})`
                : pill.label}
            </button>
          ))}
        </div>
      </section>

      <div className="sequencer-promo-banner">
        <div className="sequencer-promo-info">
          <h3>✦ Harmonic Mood Sequencer</h3>
          <p>
            Order songs by energy level and BPM curves to avoid sudden jarring
            volume or tempo transitions.
          </p>
        </div>
        <Link
          to="/sequencer"
          className="primary-button"
          style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}
        >
          <span>▶</span> Start Flow
        </Link>
      </div>

      <section className="catalog-section">
        <div className="catalog-section-header">
          <div>
            <h2>
              Curated Soundtracks ({filteredSongs.length} track
              {filteredSongs.length === 1 ? '' : 's'})
            </h2>
            <small style={{ color: 'var(--text-muted)' }}>
              Listen-only access synced directly from MongoDB database
            </small>
          </div>
        </div>

        <div className="user-catalog-grid">
          {loading ? (
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '40px',
                color: 'var(--text-muted)',
              }}
            >
              Loading tracks from database...
            </div>
          ) : filteredSongs.length === 0 ? (
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '60px 20px',
                background: 'rgba(255,255,255,0.02)',
                borderRadius: '16px',
                border: '1px dashed var(--border)',
              }}
            >
              <div
                style={{
                  fontSize: '2.2rem',
                  marginBottom: '12px',
                  color: 'var(--text-dim)',
                }}
              >
                ♫
              </div>
              <h3 style={{ color: 'var(--text)', marginBottom: '6px' }}>
                No Tracks Available
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No matching tracks found for this mood filter.
              </p>
            </div>
          ) : (
            filteredSongs.map((song) => {
              const coverUrl = getSongCoverImage(song);
              return (
                <div
                  key={song.id}
                  className="user-song-card"
                  onClick={() => playSong(song, filteredSongs)}
                >
                  <div className="user-card-cover-wrap">
                    <img
                      src={coverUrl}
                      alt={song.title}
                      className="user-card-cover"
                      onError={(e) => {
                        e.currentTarget.src = '/images/covers/cover-1.png';
                      }}
                    />
                    <div className="user-card-play-overlay">
                      <button
                        type="button"
                        className="card-play-btn"
                        title={`Play ${song.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          playSong(song, filteredSongs);
                        }}
                      >
                        ▶
                      </button>
                    </div>
                  </div>
                  <h4 className="user-card-title">{song.title}</h4>
                  <p className="user-card-artist">{song.artist}</p>
                  <div className="user-card-meta">
                    <span className="card-mood-badge">
                      {song.mood || 'Calm'}
                    </span>
                    <span>⚡ {song.energy || 5}/10</span>
                    <span>{song.tempo || 120} BPM</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </Layout>
  );
}
