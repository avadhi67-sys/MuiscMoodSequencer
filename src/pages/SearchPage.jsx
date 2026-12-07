import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { usePlayer } from '../context/PlayerContext';
import { fetchSongsApi } from '../utils/api';
import { getSongCoverImage } from '../utils/musicHelpers';
import '../styles/search.css';
import '../styles/library.css';

const MOODS = [
  { value: 'all', label: 'All Tracks' },
  { value: 'Calm', label: 'Calm' },
  { value: 'Dreamy', label: 'Dreamy' },
  { value: 'Romantic', label: 'Romantic' },
  { value: 'Happy', label: 'Happy' },
  { value: 'Energetic', label: 'Energetic' },
  { value: 'Emotional', label: 'Emotional' },
  { value: 'Melancholic', label: 'Melancholic' },
  { value: 'Intense', label: 'Intense' },
];

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const { playSong } = usePlayer();
  const mainInputRef = useRef(null);

  const [songs, setSongs] = useState([]);
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [mood, setMood] = useState(() => searchParams.get('mood') || 'all');

  useEffect(() => {
    const qParam = searchParams.get('q');
    const mParam = searchParams.get('mood');
    if (qParam !== null) setQuery(qParam);
    if (mParam !== null) setMood(mParam);
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;
    fetchSongsApi().then((data) => {
      if (mounted) setSongs(data);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((song) => {
      if (
        mood !== 'all' &&
        (song.mood || '').toLowerCase() !== mood.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const titleMatch = (song.title || '').toLowerCase().includes(q);
        const artistMatch = (song.artist || '').toLowerCase().includes(q);
        const moodMatch = (song.mood || '').toLowerCase().includes(q);
        const bpmMatch = String(song.tempo || '').includes(q);
        if (!titleMatch && !artistMatch && !moodMatch && !bpmMatch) {
          return false;
        }
      }
      return true;
    });
  }, [songs, query, mood]);

  const heading = useMemo(() => {
    const cleanQ = query.trim();
    if (mood !== 'all' && cleanQ) return `"${cleanQ}" in ${mood}`;
    if (mood !== 'all') return `${mood} Tracks`;
    if (cleanQ) return `Results for "${cleanQ}"`;
    return 'All Tracks';
  }, [mood, query]);

  return (
    <Layout
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="Search by title, artist, mood..."
      showPlayer
      playerDefaultTitle="No song selected"
      playerDefaultArtist="—"
    >
      <section className="search-header">
        <span className="section-tag">INSTANT DISCOVERY</span>
        <h1>
          Explore your <span>music library.</span>
        </h1>
        <p className="search-description">
          Search tracks by keywords or filter across acoustic mood signatures.
        </p>

        <div className="search-bar-container">
          <div className="search-input-wrapper">
            <span className="search-icon">⌕</span>
            <input
              ref={mainInputRef}
              type="text"
              placeholder="Search songs, artists, BPM or vibes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <button
              type="button"
              className="clear-button"
              title="Clear"
              style={{ display: query.trim() ? 'flex' : 'none' }}
              onClick={() => {
                setQuery('');
                mainInputRef.current?.focus();
              }}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="filter-pills">
          {MOODS.map((m) => (
            <button
              key={m.value}
              type="button"
              className={`pill${
                mood.toLowerCase() === m.value.toLowerCase() ? ' active' : ''
              }`}
              onClick={() => setMood(m.value)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </section>

      <section className="songs-section">
        <div className="songs-section-header">
          <div>
            <span className="section-tag">SEARCH RESULTS</span>
            <h2>{heading}</h2>
          </div>
          <span className="song-count">
            {filteredSongs.length} track{filteredSongs.length === 1 ? '' : 's'}
          </span>
        </div>

        {filteredSongs.length === 0 ? (
          <div className="empty-library" style={{ display: 'flex' }}>
            <div className="empty-icon">⌕</div>
            <h3>No tracks found</h3>
            <p>
              Try searching for a different keyword, artist, or clear the mood
              filter.
            </p>
          </div>
        ) : (
          <div className="song-grid">
            {filteredSongs.map((song) => {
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
                      onClick={() => playSong(song, filteredSongs)}
                    >
                      <span>▶</span> Play
                    </button>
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
