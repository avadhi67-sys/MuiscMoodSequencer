import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import {
  fetchSongsApi,
  fetchArtistsApi,
  createSongApi,
} from '../utils/api';
import '../styles/add-song.css';

export default function AddSongPage() {
  const navigate = useNavigate();

  const [artistOptions, setArtistOptions] = useState([]);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [mood, setMood] = useState('');
  const [tempo, setTempo] = useState('');
  const [energy, setEnergy] = useState(5);
  const [imageFile, setImageFile] = useState(null);
  const [imageFileName, setImageFileName] = useState(
    'Choose custom cover image (or leave empty for auto art)'
  );
  const [audioFile, setAudioFile] = useState(null);
  const [audioFileName, setAudioFileName] = useState(
    'Click to select an audio file'
  );
  const [message, setMessage] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchSongsApi(), fetchArtistsApi()]).then(
      ([songs, profiles]) => {
        if (!mounted) return;
        const counts = {};
        profiles.forEach((p) => {
          const n = (p.name || '').trim();
          if (n) counts[n] = 0;
        });
        songs.forEach((s) => {
          const n = (s.artist || '').trim();
          if (n) counts[n] = (counts[n] || 0) + 1;
        });
        const sorted = Object.keys(counts)
          .sort()
          .map((name) => ({ name, count: counts[name] }));
        setArtistOptions(sorted);
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  const handleArtistChange = (e) => {
    const val = e.target.value;
    if (val === '__NEW__') {
      const newName = window.prompt('Enter new artist name:');
      if (newName && newName.trim()) {
        const trimmed = newName.trim();
        const existing = artistOptions.find(
          (a) => a.name.toLowerCase() === trimmed.toLowerCase()
        );
        if (existing) {
          setArtist(existing.name);
        } else {
          setArtistOptions((prev) => [
            ...prev,
            { name: trimmed, count: 0, isNew: true },
          ]);
          setArtist(trimmed);
        }
      }
    } else {
      setArtist(val);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    const cleanTitle = title.trim();
    const cleanArtist = artist.trim();
    const numEnergy = Number(energy);
    const numTempo = Number(tempo);

    if (!cleanTitle) {
      setMessage({ text: 'Please enter the song title.', type: 'error' });
      return;
    }
    if (!cleanArtist) {
      setMessage({ text: 'Please enter the artist name.', type: 'error' });
      return;
    }
    if (!mood) {
      setMessage({ text: 'Please select a mood.', type: 'error' });
      return;
    }
    if (numEnergy < 1 || numEnergy > 10) {
      setMessage({ text: 'Energy must be between 1 and 10.', type: 'error' });
      return;
    }
    if (numTempo < 40 || numTempo > 220) {
      setMessage({ text: 'BPM must be between 40 and 220.', type: 'error' });
      return;
    }
    if (!audioFile) {
      setMessage({ text: 'Please choose an audio file.', type: 'error' });
      return;
    }
    if (audioFile.type && !audioFile.type.startsWith('audio/')) {
      setMessage({
        text: 'Please choose a valid audio file.',
        type: 'error',
      });
      return;
    }

    setSubmitting(true);
    setMessage({ text: 'Saving your song...', type: '' });

    try {
      await createSongApi({
        title: cleanTitle,
        artist: cleanArtist,
        mood,
        energy: numEnergy,
        tempo: numTempo,
        imageFile,
        audioFile,
      });

      setMessage({
        text: '✓ Song added to your library!',
        type: 'success',
      });
      setTitle('');
      setArtist('');
      setMood('');
      setTempo('');
      setEnergy(5);
      setImageFile(null);
      setAudioFile(null);
      setImageFileName(
        'Choose custom cover image (or leave empty for auto art)'
      );
      setAudioFileName('Click to select an audio file');

      setTimeout(() => {
        navigate('/library');
      }, 900);
    } catch (err) {
      setMessage({
        text: err.message || 'Something went wrong while saving the song.',
        type: 'error',
      });
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <section className="add-song-header">
        <span className="section-tag">CATALOG INGESTION</span>
        <h1>
          Add a track to <span>your library.</span>
        </h1>
        <p className="section-description">
          Tag your song with acoustic dimensions. SonicFlow uses mood resonance,
          energy level, and BPM to sequence transitions.
        </p>
      </section>

      <section className="add-song-container">
        <div className="form-card">
          <div className="form-header">
            <div className="form-icon">♫</div>
            <div>
              <h2>Track Information</h2>
              <p>Enter the musical attributes for this track</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="songTitle">Track Title</label>
                <input
                  type="text"
                  id="songTitle"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label htmlFor="songArtist">Artist / Creator</label>
                  <span className="field-hint">
                    {artistOptions.length > 0
                      ? `${artistOptions.length} in catalog`
                      : ''}
                  </span>
                </div>
                <select
                  id="songArtist"
                  value={artist}
                  onChange={handleArtistChange}
                  required
                >
                  <option value="">
                    {artistOptions.length > 0
                      ? 'Select artist...'
                      : 'No artists yet'}
                  </option>
                  {artistOptions.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.isNew
                        ? `★ ${a.name} (New)`
                        : `${a.name} (${a.count} track${
                            a.count === 1 ? '' : 's'
                          })`}
                    </option>
                  ))}
                  <option value="__NEW__">＋ Add New Artist...</option>
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="songMood">Mood Vibe</label>
                <select
                  id="songMood"
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  required
                >
                  <option value="">Select mood...</option>
                  <option value="Calm">Calm</option>
                  <option value="Dreamy">Dreamy</option>
                  <option value="Romantic">Romantic</option>
                  <option value="Happy">Happy</option>
                  <option value="Energetic">Energetic</option>
                  <option value="Emotional">Emotional</option>
                  <option value="Melancholic">Melancholic</option>
                  <option value="Intense">Intense</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="songTempo">Tempo (BPM)</label>
                <input
                  type="number"
                  id="songTempo"
                  placeholder="e.g. 120"
                  min="40"
                  max="220"
                  value={tempo}
                  onChange={(e) => setTempo(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="songEnergy">Energy Level</label>
                <span className="range-value">{energy} / 10</span>
              </div>
              <input
                type="range"
                id="songEnergy"
                min="1"
                max="10"
                step="1"
                value={energy}
                onChange={(e) => setEnergy(e.target.value)}
              />
              <div className="range-labels">
                <span>1 (Ambient / Chill)</span>
                <span>5 (Moderate)</span>
                <span>10 (High Energy / Peak)</span>
              </div>
            </div>

            <div className="form-group">
              <label>Cover Artwork (Optional)</label>
              <label
                htmlFor="songImage"
                className="audio-upload"
                style={{ padding: '12px 16px' }}
              >
                <div className="upload-icon">📷</div>
                <div className="upload-text">
                  <strong>{imageFileName}</strong>
                  <span>Supports JPG, PNG, WEBP, GIF</span>
                </div>
              </label>
              <input
                type="file"
                id="songImage"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setImageFile(file);
                    setImageFileName(file.name);
                  } else {
                    setImageFile(null);
                    setImageFileName(
                      'Choose custom cover image (or leave empty for auto art)'
                    );
                  }
                }}
              />
            </div>

            <div className="form-group">
              <label>Audio File</label>
              <label htmlFor="songAudio" className="audio-upload">
                <div className="upload-icon">↑</div>
                <div className="upload-text">
                  <strong>{audioFileName}</strong>
                  <span>Supports MP3, WAV, OGG, M4A</span>
                </div>
              </label>
              <input
                type="file"
                id="songAudio"
                accept="audio/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAudioFile(file);
                    setAudioFileName(file.name);
                  } else {
                    setAudioFile(null);
                    setAudioFileName('Click to select an audio file');
                  }
                }}
              />
            </div>

            {message.text && (
              <div
                className={`form-message ${message.type}`}
                style={{ display: 'block' }}
              >
                {message.text}
              </div>
            )}

            <button
              type="submit"
              className="add-song-button"
              disabled={submitting}
            >
              <span>✦</span>{' '}
              {submitting ? 'Uploading Track...' : 'Add Track to SonicFlow'}
            </button>
          </form>
        </div>

        <div className="info-card">
          <span className="card-tag">FLOW ENGINE TIPS</span>
          <h2>How It Works</h2>
          <p>
            Accurate metadata creates cleaner transition paths between songs in
            your sequence.
          </p>

          <div className="factor-guide">
            <div className="factor-card">
              <div className="factor-icon">✦</div>
              <div>
                <strong>Mood Resonance</strong>
                <span>
                  Prevents emotional jarring between sequential songs.
                </span>
              </div>
            </div>

            <div className="factor-card">
              <div className="factor-icon">⚡</div>
              <div>
                <strong>Energy Dynamics</strong>
                <span>
                  Controls the build-up or cool-down curves of your playlist.
                </span>
              </div>
            </div>

            <div className="factor-card">
              <div className="factor-icon">↗</div>
              <div>
                <strong>Tempo Continuity</strong>
                <span>
                  Matches rhythm signatures for natural transitions.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
