import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { fetchSongsApi, fetchArtistsApi } from '../utils/api';
import '../styles/library.css';
import '../styles/artists.css';

export default function ArtistsPage() {
  const { isAdmin } = useAuth();
  const { playSong } = usePlayer();

  const [artists, setArtists] = useState([]);
  const [totalTracks, setTotalTracks] = useState(0);
  const [search, setSearch] = useState('');
  const [modalArtist, setModalArtist] = useState(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchSongsApi(), fetchArtistsApi()]).then(
      ([songs, profiles]) => {
        if (!mounted) return;
        setTotalTracks(songs.length);

        const map = {};
        profiles.forEach((p) => {
          const name = (p.name || '').trim();
          if (!name) return;
          map[name] = {
            name,
            bio: p.bio || '',
            image: p.image || '',
            songs: [],
            moods: new Set(p.mood ? [p.mood] : []),
          };
        });

        songs.forEach((song) => {
          const artistName = (song.artist || '').trim() || 'Unknown Artist';
          if (!map[artistName]) {
            map[artistName] = {
              name: artistName,
              bio: '',
              image: '',
              songs: [],
              moods: new Set(),
            };
          }
          map[artistName].songs.push(song);
          if (song.mood) map[artistName].moods.add(song.mood);
        });

        const list = Object.values(map).sort((a, b) => {
          if (b.songs.length !== a.songs.length) {
            return b.songs.length - a.songs.length;
          }
          return a.name.localeCompare(b.name);
        });

        setArtists(list);
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalArtist(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredArtists = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return artists;
    return artists.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        Array.from(a.moods).some((m) => m.toLowerCase().includes(q))
    );
  }, [artists, search]);

  const artworksCount = useMemo(
    () => artists.filter((a) => Boolean(a.image)).length,
    [artists]
  );

  return (
    <Layout
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search artists or moods..."
      showPlayer
      playerDefaultTitle="No song selected"
      playerDefaultArtist="—"
    >
      <section className="artists-header">
        <div>
          <span className="section-tag">CURATION &amp; DISCOGRAPHY</span>
          <h1>
            My <span>Artists.</span>
          </h1>
          <p className="artists-description">
            Explore the creators in your music collection grouped by artist
            signatures, track density, and sonic moods.
          </p>
        </div>

        {isAdmin && (
          <Link to="/add-artist" className="library-add-button">
            <span>＋</span> Add New Artist
          </Link>
        )}
      </section>

      <section className="artists-stats">
        <div className="stat-card">
          <div className="stat-icon">🎤</div>
          <div>
            <strong>{artists.length}</strong>
            <span>Total Artists</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🖼️</div>
          <div>
            <strong>{artworksCount}</strong>
            <span>Profiles With Art</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">♫</div>
          <div>
            <strong>{totalTracks}</strong>
            <span>Total Tracks</span>
          </div>
        </div>
      </section>

      <section className="artists-section">
        <div className="artists-section-header">
          <div>
            <h2>All Artists</h2>
          </div>
          <div className="artist-count">
            {filteredArtists.length} Artist
            {filteredArtists.length === 1 ? '' : 's'}
          </div>
        </div>

        {filteredArtists.length === 0 ? (
          <div className="empty-library" style={{ display: 'flex' }}>
            <div className="empty-icon">🎤</div>
            <h3>No artists found</h3>
            <p>
              Import songs with artist names to build your artist discography
              collection.
            </p>
            {isAdmin && (
              <Link
                to="/add-song"
                className="primary-button"
                style={{ marginTop: '8px' }}
              >
                <span>＋</span> Add Your First Track
              </Link>
            )}
          </div>
        ) : (
          <div className="artist-grid">
            {filteredArtists.map((artist) => {
              const initial = artist.name.charAt(0).toUpperCase() || '♪';
              const moodTags = Array.from(artist.moods).slice(0, 3);
              const noTracks = artist.songs.length === 0;

              return (
                <div key={artist.name} className="artist-card">
                  <div className="artist-avatar-wrap">
                    <div className="artist-avatar">
                      {artist.image ? (
                        <img
                          src={artist.image}
                          alt={artist.name}
                          className="artist-avatar-img"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        initial
                      )}
                    </div>
                    <span className="artist-badge-count">
                      {artist.songs.length}
                    </span>
                  </div>

                  <div className="artist-info">
                    <h3>{artist.name}</h3>
                    <p>
                      {artist.songs.length} track
                      {artist.songs.length === 1 ? '' : 's'} in catalog
                    </p>
                  </div>

                  <div className="artist-moods">
                    {moodTags.length > 0 ? (
                      moodTags.map((m) => (
                        <span key={m} className="artist-mood-tag">
                          {m}
                        </span>
                      ))
                    ) : (
                      <span className="artist-mood-tag">Acoustic</span>
                    )}
                  </div>

                  <div className="artist-actions">
                    <button
                      type="button"
                      className="artist-play-btn"
                      disabled={noTracks}
                      style={
                        noTracks
                          ? { opacity: 0.5, cursor: 'not-allowed' }
                          : undefined
                      }
                      onClick={() =>
                        !noTracks && playSong(artist.songs[0], artist.songs)
                      }
                    >
                      <span>▶</span> {noTracks ? 'No Tracks' : 'Play All'}
                    </button>
                    <button
                      type="button"
                      className="artist-view-btn"
                      title="View tracklist"
                      disabled={noTracks}
                      style={
                        noTracks
                          ? { opacity: 0.5, cursor: 'not-allowed' }
                          : undefined
                      }
                      onClick={() => !noTracks && setModalArtist(artist)}
                    >
                      <span>♫</span> Tracks
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {modalArtist && (
        <div
          className="artist-modal-overlay"
          style={{ display: 'flex' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalArtist(null);
          }}
        >
          <div className="artist-modal">
            <div className="artist-modal-header">
              <h3>
                {modalArtist.name} ({modalArtist.songs.length} Tracks)
              </h3>
              <button
                type="button"
                className="artist-modal-close"
                aria-label="Close modal"
                onClick={() => setModalArtist(null)}
              >
                ✕
              </button>
            </div>
            <div className="artist-modal-body">
              {modalArtist.songs.map((song, idx) => (
                <div key={song.id} className="artist-track-item">
                  <div className="artist-track-item-info">
                    <strong>
                      {idx + 1}. {song.title || 'Untitled'}
                    </strong>
                    <span>
                      {song.mood || 'Unknown'} • ⚡ {song.energy || 0} •{' '}
                      {song.tempo || 0} BPM
                    </span>
                  </div>
                  <button
                    type="button"
                    className="play-song"
                    style={{ padding: '7px 14px', fontSize: '11px' }}
                    onClick={() => playSong(song, modalArtist.songs)}
                  >
                    <span>▶</span> Play
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
