import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { fetchSongsApi, deleteSongApi } from '../utils/api';
import { getSongCoverImage } from '../utils/musicHelpers';
import '../styles/library.css';

const MOOD_GLOW_COLORS = {
  happy:
    'radial-gradient(circle, rgba(184, 80, 50, 0.45) 0%, rgba(0,0,0,0) 70%)',
  energetic:
    'radial-gradient(circle, rgba(252, 240, 214, 0.5) 0%, rgba(0,0,0,0) 70%)',
  chill:
    'radial-gradient(circle, rgba(60, 90, 110, 0.45) 0%, rgba(0,0,0,0) 70%)',
  calm:
    'radial-gradient(circle, rgba(70, 110, 95, 0.45) 0%, rgba(0,0,0,0) 70%)',
  sad: 'radial-gradient(circle, rgba(50, 45, 85, 0.5) 0%, rgba(0,0,0,0) 70%)',
  melancholy:
    'radial-gradient(circle, rgba(65, 50, 80, 0.45) 0%, rgba(0,0,0,0) 70%)',
  romantic:
    'radial-gradient(circle, rgba(252, 240, 214, 0.55) 0%, rgba(0,0,0,0) 70%)',
  dark: 'radial-gradient(circle, rgba(40, 40, 55, 0.5) 0%, rgba(0,0,0,0) 70%)',
  default:
    'radial-gradient(circle, rgba(252, 240, 214, 0.42) 0%, rgba(0,0,0,0) 70%)',
};

export default function LibraryPage() {
  const { isAdmin } = useAuth();
  const { playSong, setSongList } = usePlayer();

  const [songs, setSongs] = useState([]);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('coverflow'); // 'coverflow' | 'grid'
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef(0);

  const loadLibrary = useCallback(async () => {
    const data = await fetchSongsApi();
    setSongs(data);
    setSongList(data);
  }, [setSongList]);

  useEffect(() => {
    loadLibrary();
  }, [loadLibrary]);

  const displayedSongs = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return songs;
    return songs.filter(
      (s) =>
        (s.title || '').toLowerCase().includes(q) ||
        (s.artist || '').toLowerCase().includes(q) ||
        (s.mood || '').toLowerCase().includes(q)
    );
  }, [songs, search]);

  useEffect(() => {
    if (activeIndex >= displayedSongs.length) {
      setActiveIndex(Math.max(0, displayedSongs.length - 1));
    }
  }, [displayedSongs.length, activeIndex]);

  const stats = useMemo(() => {
    const moods = new Set();
    let totalEnergy = 0;
    songs.forEach((s) => {
      if (s.mood) moods.add(String(s.mood).toLowerCase());
      totalEnergy += Number(s.energy) || 0;
    });
    return {
      totalSongs: songs.length,
      totalMoods: moods.size,
      avgEnergy: songs.length ? (totalEnergy / songs.length).toFixed(1) : '0',
    };
  }, [songs]);

  const prevCoverflow = useCallback(() => {
    if (!displayedSongs.length) return;
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : displayedSongs.length - 1));
  }, [displayedSongs.length]);

  const nextCoverflow = useCallback(() => {
    if (!displayedSongs.length) return;
    setActiveIndex((prev) => (prev < displayedSongs.length - 1 ? prev + 1 : 0));
  }, [displayedSongs.length]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (viewMode !== 'coverflow' || !displayedSongs.length) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevCoverflow();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextCoverflow();
      } else if ((e.key === 'Enter' || e.key === ' ') && tag !== 'BUTTON') {
        e.preventDefault();
        const current = displayedSongs[activeIndex];
        if (current) playSong(current, songs);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [
    viewMode,
    displayedSongs,
    activeIndex,
    prevCoverflow,
    nextCoverflow,
    playSong,
    songs,
  ]);

  const handleDeleteSong = async (song) => {
    if (!window.confirm(`Delete "${song.title}" from your library?`)) return;
    try {
      await deleteSongApi(song.id);
      await loadLibrary();
    } catch (err) {
      alert('Could not delete the song: ' + err.message);
    }
  };

  const activeSong = displayedSongs[activeIndex] || null;
  const activeMoodKey = String(activeSong?.mood || '').toLowerCase().trim();
  const glowBg = MOOD_GLOW_COLORS[activeMoodKey] || MOOD_GLOW_COLORS.default;

  return (
    <Layout
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setActiveIndex(0);
      }}
      searchPlaceholder="Filter songs by title, artist, mood..."
      showPlayer
      playerDefaultTitle="Your Flow"
      playerDefaultArtist="Select a track to play"
    >
      <section className="library-header">
        <div>
          <span className="section-tag">COLLECTION</span>
          <h1>
            My <span>Library.</span>
          </h1>
          <p className="library-description">
            Your analyzed audio tracks cataloged with acoustic metadata. Every
            track fuels the SonicFlow sequencing engine.
          </p>
        </div>

        {isAdmin && (
          <Link to="/add-song" className="library-add-button">
            <span>＋</span> Add New Track
          </Link>
        )}
      </section>

      <section className="library-stats">
        <div className="stat-card">
          <div className="stat-icon">♫</div>
          <div>
            <strong>{stats.totalSongs}</strong>
            <span>Total Tracks</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✦</div>
          <div>
            <strong>{stats.totalMoods}</strong>
            <span>Unique Moods</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚡</div>
          <div>
            <strong>{stats.avgEnergy}</strong>
            <span>Avg Energy (1-10)</span>
          </div>
        </div>
      </section>

      <section className="songs-section">
        <div className="songs-section-header">
          <div>
            <h2>Your Track Collection</h2>
          </div>
          <div className="library-header-actions">
            <div className="view-mode-toggle" title="Toggle Display Mode">
              <button
                type="button"
                className={`view-toggle-btn${
                  viewMode === 'coverflow' ? ' active' : ''
                }`}
                onClick={() => setViewMode('coverflow')}
                title="3D Cover Flow View"
              >
                <span>◈</span> 3D Flow
              </button>
              <button
                type="button"
                className={`view-toggle-btn${
                  viewMode === 'grid' ? ' active' : ''
                }`}
                onClick={() => setViewMode('grid')}
                title="Grid View"
              >
                <span>⊞</span> Grid
              </button>
            </div>
            <span className="song-count">
              {displayedSongs.length}{' '}
              {displayedSongs.length === 1 ? 'track' : 'tracks'}
            </span>
          </div>
        </div>

        {displayedSongs.length === 0 ? (
          <div className="empty-library" style={{ display: 'flex' }}>
            <div className="empty-icon">♫</div>
            <h3>Your library is empty</h3>
            <p>
              Add your first song with custom mood and tempo tags to start
              building seamless flows.
            </p>
            {isAdmin && (
              <Link to="/add-song" className="primary-button">
                <span>＋</span> Add Your First Track
              </Link>
            )}
          </div>
        ) : viewMode === 'coverflow' ? (
          <div className="coverflow-container" style={{ display: 'flex' }}>
            <div
              className="coverflow-ambient-glow"
              style={{ background: glowBg }}
            />

            <button
              type="button"
              className="coverflow-nav-btn prev"
              onClick={prevCoverflow}
              title="Previous Track (Left Arrow)"
              aria-label="Previous Track"
            >
              <span>❮</span>
            </button>

            <div
              className="coverflow-stage"
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                const diffX =
                  touchStartX.current - e.changedTouches[0].clientX;
                if (Math.abs(diffX) > 50) {
                  if (diffX > 0) nextCoverflow();
                  else prevCoverflow();
                }
              }}
            >
              <div className="coverflow-track">
                {displayedSongs.map((song, index) => {
                  const offset = index - activeIndex;
                  const absOffset = Math.abs(offset);
                  const coverUrl = getSongCoverImage(song);

                  let cardStyle = {};
                  if (offset === 0) {
                    cardStyle = {
                      transform:
                        'translateX(0px) translateZ(42px) rotateY(0deg) scale(1.05)',
                      opacity: 1,
                      filter: 'brightness(1)',
                      zIndex: 30,
                      pointerEvents: 'auto',
                    };
                  } else if (offset < 0) {
                    const tx = offset * 82 - 18;
                    const tz = -Math.min(absOffset * 38, 150);
                    const rotY = Math.min(31 + absOffset * 3, 50);
                    const scale = Math.max(0.87 - absOffset * 0.06, 0.65);
                    const opacity =
                      absOffset <= 4 ? Math.max(1 - absOffset * 0.22, 0.15) : 0;
                    const brightness = Math.max(0.78 - absOffset * 0.16, 0.3);
                    cardStyle = {
                      transform: `translateX(${tx}px) translateZ(${tz}px) rotateY(${rotY}deg) scale(${scale})`,
                      opacity,
                      filter: `brightness(${brightness})`,
                      zIndex: 30 - absOffset,
                      pointerEvents: absOffset <= 3 ? 'auto' : 'none',
                    };
                  } else {
                    const tx = offset * 82 + 18;
                    const tz = -Math.min(absOffset * 38, 150);
                    const rotY = -Math.min(31 + absOffset * 3, 50);
                    const scale = Math.max(0.87 - absOffset * 0.06, 0.65);
                    const opacity =
                      absOffset <= 4 ? Math.max(1 - absOffset * 0.22, 0.15) : 0;
                    const brightness = Math.max(0.78 - absOffset * 0.16, 0.3);
                    cardStyle = {
                      transform: `translateX(${tx}px) translateZ(${tz}px) rotateY(${rotY}deg) scale(${scale})`,
                      opacity,
                      filter: `brightness(${brightness})`,
                      zIndex: 30 - absOffset,
                      pointerEvents: absOffset <= 3 ? 'auto' : 'none',
                    };
                  }

                  return (
                    <div
                      key={song.id}
                      className={`coverflow-card${
                        offset === 0 ? ' active' : ''
                      }`}
                      style={cardStyle}
                      onClick={() => {
                        if (index !== activeIndex) {
                          setActiveIndex(index);
                        } else {
                          playSong(song, songs);
                        }
                      }}
                    >
                      <div className="coverflow-artwork">
                        <img
                          src={coverUrl}
                          alt={song.title || 'Track'}
                          className="coverflow-artwork-img"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = '/images/covers/cover-1.png';
                          }}
                        />
                        <div className="coverflow-play-overlay">
                          <div
                            className="coverflow-play-btn-circle"
                            title="Play Track"
                          >
                            ▶
                          </div>
                        </div>
                      </div>
                      <div className="coverflow-meta">
                        <h3 className="coverflow-title">
                          {song.title || 'Untitled'}
                        </h3>
                        <p className="coverflow-artist">
                          {song.artist || 'Unknown Artist'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              className="coverflow-nav-btn next"
              onClick={nextCoverflow}
              title="Next Track (Right Arrow)"
              aria-label="Next Track"
            >
              <span>❯</span>
            </button>

            <div className="coverflow-active-dock">
              <div className="active-dock-info">
                <div className="active-dock-meta">
                  <span className="active-dock-mood">
                    {activeSong?.mood || 'Music'}
                  </span>
                  <span className="active-dock-stat">
                    ⚡ {activeSong?.energy || 0}
                  </span>
                  <span className="active-dock-stat">
                    {activeSong?.tempo || 0} BPM
                  </span>
                </div>
              </div>
              <div className="active-dock-actions">
                <button
                  type="button"
                  className="dock-play-btn"
                  onClick={() => activeSong && playSong(activeSong, songs)}
                >
                  <span>▶</span> Play Track
                </button>
                {isAdmin && activeSong && (
                  <button
                    type="button"
                    className="dock-delete-btn"
                    title="Delete current track"
                    aria-label="Delete current track"
                    onClick={() => handleDeleteSong(activeSong)}
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <line x1="10" y1="11" x2="10" y2="17" />
                      <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            <div className="coverflow-pagination">
              {displayedSongs.map((song, idx) => (
                <div
                  key={song.id}
                  className={`coverflow-dot${
                    idx === activeIndex ? ' active' : ''
                  }`}
                  title={`${song.title} - ${song.artist}`}
                  onClick={() => setActiveIndex(idx)}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="song-grid" style={{ display: 'grid' }}>
            {displayedSongs.map((song) => {
              const coverUrl = getSongCoverImage(song);
              return (
                <div key={song.id} className="song-card">
                  <div className="song-cover">
                    <img
                      src={coverUrl}
                      alt={song.title || 'Track'}
                      className="song-cover-img"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = '/images/covers/cover-1.png';
                      }}
                    />
                  </div>
                  <div className="song-info">
                    <h3>{song.title || 'Untitled'}</h3>
                    <p>{song.artist || 'Unknown Artist'}</p>
                  </div>
                  <div className="song-details">
                    <span>{song.mood || 'Unknown'}</span>
                    <span>⚡ {song.energy || 0}</span>
                    <span>{song.tempo || 0} BPM</span>
                  </div>
                  <div className="song-actions">
                    <button
                      type="button"
                      className="play-song"
                      onClick={() => playSong(song, songs)}
                    >
                      <span>▶</span> Play
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        className="delete-song"
                        title="Delete song"
                        aria-label="Delete song"
                        onClick={() => handleDeleteSong(song)}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          <line x1="10" y1="11" x2="10" y2="17" />
                          <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </Layout>
  );
}
