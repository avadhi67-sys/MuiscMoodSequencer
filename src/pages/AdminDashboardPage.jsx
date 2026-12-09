import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { usePlayer } from '../context/PlayerContext';
import {
  fetchStatsApi,
  fetchSongsApi,
  fetchArtistsApi,
  fetchUsersApi,
  createSongApi,
  updateSongApi,
  deleteSongApi,
  createArtistApi,
  updateArtistApi,
  deleteArtistApi,
} from '../utils/api';
import { getSongCoverImage } from '../utils/musicHelpers';
import '../styles/admin-dashboard.css';

export default function AdminDashboardPage() {
  const { playSong } = usePlayer();

  const [stats, setStats] = useState({
    totalSongs: 0,
    totalArtists: 0,
    totalUsers: 0,
    uniqueMoods: 0,
    averageEnergy: 0,
  });
  const [songs, setSongs] = useState([]);
  const [artists, setArtists] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('songsTab');

  // Filters
  const [songSearch, setSongSearch] = useState('');
  const [songMoodFilter, setSongMoodFilter] = useState('all');
  const [artistSearch, setArtistSearch] = useState('');

  // Active modal: null | 'addSong' | 'editSong' | 'addArtist' | 'editArtist'
  const [activeModal, setActiveModal] = useState(null);

  // Add Song state
  const [addSongForm, setAddSongForm] = useState({
    title: '',
    artist: '',
    mood: '',
    energy: 5,
    tempo: 120,
    audioFile: null,
    coverFile: null,
  });
  const [addSongMsg, setAddSongMsg] = useState(null);

  // Edit Song state
  const [editSongForm, setEditSongForm] = useState({
    id: '',
    title: '',
    artist: '',
    mood: 'Calm',
    energy: 5,
    tempo: 120,
    coverFile: null,
  });
  const [editSongMsg, setEditSongMsg] = useState(null);

  // Add Artist state
  const [addArtistForm, setAddArtistForm] = useState({
    name: '',
    mood: '',
    bio: '',
    imageFile: null,
  });
  const [addArtistMsg, setAddArtistMsg] = useState(null);

  // Edit Artist state
  const [editArtistForm, setEditArtistForm] = useState({
    id: '',
    name: '',
    mood: '',
    bio: '',
    imageFile: null,
  });
  const [editArtistMsg, setEditArtistMsg] = useState(null);

  const loadStats = useCallback(async () => {
    try {
      const data = await fetchStatsApi();
      setStats({
        totalSongs: data.totalSongs || 0,
        totalArtists: data.totalArtists || 0,
        totalUsers: data.totalUsers || 0,
        uniqueMoods: data.uniqueMoods || 0,
        averageEnergy: data.averageEnergy || 0,
      });
    } catch (e) {
      console.error('Failed to load admin stats:', e);
    }
  }, []);

  const loadSongs = useCallback(async () => {
    const data = await fetchSongsApi();
    setSongs(data);
  }, []);

  const loadArtists = useCallback(async () => {
    const data = await fetchArtistsApi();
    setArtists(data);
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const data = await fetchUsersApi();
      setUsers(data);
    } catch (e) {
      console.error('Error loading users:', e);
    }
  }, []);

  useEffect(() => {
    Promise.all([loadStats(), loadSongs(), loadArtists(), loadUsers()]);
  }, [loadStats, loadSongs, loadArtists, loadUsers]);

  const filteredSongs = useMemo(() => {
    const q = songSearch.toLowerCase().trim();
    return songs.filter((s) => {
      const matchQuery =
        !q ||
        (s.title && s.title.toLowerCase().includes(q)) ||
        (s.artist && s.artist.toLowerCase().includes(q)) ||
        (s.mood && s.mood.toLowerCase().includes(q));
      const matchMood =
        songMoodFilter === 'all' ||
        (s.mood && s.mood.toLowerCase() === songMoodFilter.toLowerCase());
      return matchQuery && matchMood;
    });
  }, [songs, songSearch, songMoodFilter]);

  const filteredArtists = useMemo(() => {
    const q = artistSearch.toLowerCase().trim();
    return artists.filter(
      (a) => !q || (a.name && a.name.toLowerCase().includes(q))
    );
  }, [artists, artistSearch]);

  const handleDeleteSong = async (song) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${song.title}" from MongoDB?`
      )
    )
      return;
    try {
      await deleteSongApi(song.id);
      await Promise.all([loadSongs(), loadStats()]);
    } catch (err) {
      alert('Failed to delete song: ' + err.message);
    }
  };

  const handleDeleteArtist = async (artist) => {
    if (
      !window.confirm(
        `Are you sure you want to delete artist "${artist.name}" from MongoDB?`
      )
    )
      return;
    try {
      await deleteArtistApi(artist.id || artist.name);
      await Promise.all([loadArtists(), loadStats()]);
    } catch (err) {
      alert('Failed to delete artist: ' + err.message);
    }
  };

  const handleAddSongSubmit = async (e) => {
    e.preventDefault();
    setAddSongMsg({
      text: 'Uploading track and saving to MongoDB...',
      bg: 'rgba(255,255,255,0.08)',
      color: 'inherit',
    });

    const formData = new FormData();
    formData.append('title', addSongForm.title.trim());
    formData.append('artist', addSongForm.artist.trim());
    formData.append('mood', addSongForm.mood);
    formData.append('energy', addSongForm.energy);
    formData.append('tempo', addSongForm.tempo);
    if (addSongForm.audioFile) {
      formData.append('audio', addSongForm.audioFile);
    } else {
      formData.append('audioUrl', '/assets/audio/calm-romantic.mp3');
    }
    if (addSongForm.coverFile) {
      formData.append('cover', addSongForm.coverFile);
    }

    try {
      await createSongApi(formData);
      setAddSongMsg({
        text: '✓ Track saved successfully to MongoDB!',
        bg: 'rgba(46, 204, 113, 0.2)',
        color: '#2ecc71',
      });
      setTimeout(() => {
        setActiveModal(null);
        setAddSongMsg(null);
        setAddSongForm({
          title: '',
          artist: '',
          mood: '',
          energy: 5,
          tempo: 120,
          audioFile: null,
          coverFile: null,
        });
        loadSongs();
        loadStats();
        loadArtists();
      }, 700);
    } catch (err) {
      setAddSongMsg({
        text: err.message || 'Failed to save song.',
        bg: 'rgba(231, 76, 60, 0.2)',
        color: '#e74c3c',
      });
    }
  };

  const openEditSong = (song) => {
    setEditSongForm({
      id: song.id || song._id,
      title: song.title || '',
      artist: song.artist || '',
      mood: song.mood || 'Calm',
      energy: song.energy || 5,
      tempo: song.tempo || 120,
      coverFile: null,
    });
    setEditSongMsg(null);
    setActiveModal('editSong');
  };

  const handleEditSongSubmit = async (e) => {
    e.preventDefault();
    setEditSongMsg({
      text: 'Updating track in MongoDB...',
      bg: 'rgba(255,255,255,0.08)',
      color: 'inherit',
    });

    const formData = new FormData();
    formData.append('title', editSongForm.title.trim());
    formData.append('artist', editSongForm.artist.trim());
    formData.append('mood', editSongForm.mood);
    formData.append('energy', editSongForm.energy);
    formData.append('tempo', editSongForm.tempo);
    if (editSongForm.coverFile) {
      formData.append('cover', editSongForm.coverFile);
    }

    try {
      await updateSongApi(editSongForm.id, formData);
      setEditSongMsg({
        text: '✓ Track updated successfully in MongoDB!',
        bg: 'rgba(46, 204, 113, 0.2)',
        color: '#2ecc71',
      });
      setTimeout(() => {
        setActiveModal(null);
        setEditSongMsg(null);
        loadSongs();
        loadStats();
      }, 700);
    } catch (err) {
      setEditSongMsg({
        text: err.message || 'Failed to update song.',
        bg: 'rgba(231, 76, 60, 0.2)',
        color: '#e74c3c',
      });
    }
  };

  const handleAddArtistSubmit = async (e) => {
    e.preventDefault();
    setAddArtistMsg({
      text: 'Registering artist in MongoDB...',
      bg: 'rgba(255,255,255,0.08)',
      color: 'inherit',
    });

    const formData = new FormData();
    formData.append('name', addArtistForm.name.trim());
    formData.append('mood', addArtistForm.mood.trim());
    formData.append('bio', addArtistForm.bio.trim());
    if (addArtistForm.imageFile) {
      formData.append('image', addArtistForm.imageFile);
    }

    try {
      await createArtistApi(formData);
      setAddArtistMsg({
        text: '✓ Artist profile created!',
        bg: 'rgba(46, 204, 113, 0.2)',
        color: '#2ecc71',
      });
      setTimeout(() => {
        setActiveModal(null);
        setAddArtistMsg(null);
        setAddArtistForm({ name: '', mood: '', bio: '', imageFile: null });
        loadArtists();
        loadStats();
      }, 700);
    } catch (err) {
      setAddArtistMsg({
        text: err.message || 'Failed to create artist.',
        bg: 'rgba(231, 76, 60, 0.2)',
        color: '#e74c3c',
      });
    }
  };

  const openEditArtist = (artist) => {
    setEditArtistForm({
      id: artist.id || artist._id,
      name: artist.name || '',
      mood: artist.mood || '',
      bio: artist.bio || '',
      imageFile: null,
    });
    setEditArtistMsg(null);
    setActiveModal('editArtist');
  };

  const handleEditArtistSubmit = async (e) => {
    e.preventDefault();
    setEditArtistMsg({
      text: 'Updating artist in MongoDB...',
      bg: 'rgba(255,255,255,0.08)',
      color: 'inherit',
    });

    const formData = new FormData();
    formData.append('name', editArtistForm.name.trim());
    formData.append('mood', editArtistForm.mood.trim());
    formData.append('bio', editArtistForm.bio.trim());
    if (editArtistForm.imageFile) {
      formData.append('image', editArtistForm.imageFile);
    }

    try {
      await updateArtistApi(editArtistForm.id, formData);
      setEditArtistMsg({
        text: '✓ Artist updated successfully!',
        bg: 'rgba(46, 204, 113, 0.2)',
        color: '#2ecc71',
      });
      setTimeout(() => {
        setActiveModal(null);
        setEditArtistMsg(null);
        loadArtists();
        loadStats();
      }, 700);
    } catch (err) {
      setEditArtistMsg({
        text: err.message || 'Failed to update artist.',
        bg: 'rgba(231, 76, 60, 0.2)',
        color: '#e74c3c',
      });
    }
  };

  const roleBadge = <span className="role-pill admin">👑 Admin Privileges</span>;

  return (
    <Layout
      sidebarVariant="admin"
      onSearchChange={null}
      roleBadge={roleBadge}
      showPlayer
      playerDefaultTitle="Admin Studio"
      playerDefaultArtist="Preview track"
    >
      <section className="admin-header">
        <div>
          <div className="admin-badge-row">
            <span className="role-pill admin">👑 Administrator Mode</span>
            <span className="role-pill db">🌿 MongoDB Active</span>
            <span className="role-pill admin">⚡ Express Node.js API</span>
          </div>
          <h1>
            Studio <span>Administration.</span>
          </h1>
          <p
            style={{
              color: 'var(--text-muted)',
              marginTop: '6px',
              fontSize: '0.95rem',
            }}
          >
            Full CRUD control over songs, artists, and music intelligence
            parameters. Changes persist directly into MongoDB.
          </p>
        </div>

        <div className="admin-quick-actions">
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={() => {
              setAddSongMsg(null);
              setActiveModal('addSong');
            }}
          >
            <span>＋</span> Add New Song
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            onClick={() => {
              setAddArtistMsg(null);
              setActiveModal('addArtist');
            }}
          >
            <span>＋</span> Add New Artist
          </button>
          <Link
            to="/user-dashboard"
            className="admin-btn admin-btn-secondary"
            title="Preview Listener View"
          >
            <span>🎧</span> Switch to User View
          </Link>
        </div>
      </section>

      <section className="admin-metrics-grid">
        <div className="metric-card">
          <div className="metric-icon" style={{ color: '#e5a93c' }}>
            🎵
          </div>
          <div className="metric-info">
            <h3>{stats.totalSongs}</h3>
            <span>Total Songs</span>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ color: '#4da8da' }}>
            🎤
          </div>
          <div className="metric-info">
            <h3>{stats.totalArtists}</h3>
            <span>Total Artists</span>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ color: '#2ecc71' }}>
            👥
          </div>
          <div className="metric-info">
            <h3>{stats.totalUsers}</h3>
            <span>Registered Users</span>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ color: '#bb86fc' }}>
            ✦
          </div>
          <div className="metric-info">
            <h3>{stats.uniqueMoods}</h3>
            <span>Unique Moods</span>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ color: '#ff7675' }}>
            ⚡
          </div>
          <div className="metric-info">
            <h3>{stats.averageEnergy}</h3>
            <span>Avg Energy (1-10)</span>
          </div>
        </div>
      </section>

      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab-btn${
            activeTab === 'songsTab' ? ' active' : ''
          }`}
          onClick={() => setActiveTab('songsTab')}
        >
          <span>🎵</span> Manage Songs
          <span className="admin-tab-count">{songs.length}</span>
        </button>
        <button
          type="button"
          className={`admin-tab-btn${
            activeTab === 'artistsTab' ? ' active' : ''
          }`}
          onClick={() => setActiveTab('artistsTab')}
        >
          <span>🎤</span> Manage Artists
          <span className="admin-tab-count">{artists.length}</span>
        </button>
        <button
          type="button"
          className={`admin-tab-btn${
            activeTab === 'usersTab' ? ' active' : ''
          }`}
          onClick={() => setActiveTab('usersTab')}
        >
          <span>👥</span> Users &amp; Roles
          <span className="admin-tab-count">{users.length}</span>
        </button>
      </div>

      {/* TAB 1: SONGS */}
      {activeTab === 'songsTab' && (
        <div className="admin-tab-pane active">
          <div className="admin-toolbar">
            <div className="admin-search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search songs by title, artist, or mood..."
                value={songSearch}
                onChange={(e) => setSongSearch(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <select
                className="modal-select"
                style={{ width: 'auto', padding: '8px 14px' }}
                value={songMoodFilter}
                onChange={(e) => setSongMoodFilter(e.target.value)}
              >
                <option value="all">All Moods</option>
                <option value="Energetic">Energetic</option>
                <option value="Calm">Calm</option>
                <option value="Happy">Happy</option>
                <option value="Romantic">Romantic</option>
                <option value="Dreamy">Dreamy</option>
                <option value="Chill">Chill</option>
              </select>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={() => {
                  setAddSongMsg(null);
                  setActiveModal('addSong');
                }}
              >
                <span>＋</span> New Song
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Track / Title</th>
                  <th>Artist</th>
                  <th>Mood</th>
                  <th>Energy</th>
                  <th>Tempo (BPM)</th>
                  <th>Audio Source</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSongs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      style={{
                        textAlign: 'center',
                        padding: '40px',
                        color: 'var(--text-muted)',
                      }}
                    >
                      No songs found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredSongs.map((song) => {
                    const coverUrl = getSongCoverImage(song);
                    const moodClass = `mood-${(
                      song.mood || 'default'
                    ).toLowerCase()}`;
                    return (
                      <tr key={song.id}>
                        <td>
                          <div className="table-song-cell">
                            <img
                              src={coverUrl}
                              alt="Cover"
                              className="table-cover-thumb"
                              onError={(e) => {
                                e.currentTarget.src =
                                  '/images/covers/cover-1.png';
                              }}
                            />
                            <div className="table-song-meta">
                              <strong>{song.title}</strong>
                              <span>
                                ID: {song.id ? song.id.slice(-6) : '-'}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <strong>{song.artist}</strong>
                        </td>
                        <td>
                          <span className={`table-badge ${moodClass}`}>
                            {song.mood}
                          </span>
                        </td>
                        <td>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <span>⚡ {song.energy || 5}</span>
                            <div
                              style={{
                                width: '50px',
                                height: '4px',
                                background: 'rgba(255,255,255,0.1)',
                                borderRadius: '2px',
                              }}
                            >
                              <div
                                style={{
                                  width: `${(song.energy || 5) * 10}%`,
                                  height: '100%',
                                  background: '#e5a93c',
                                  borderRadius: '2px',
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td>{song.tempo || 120} BPM</td>
                        <td
                          style={{
                            fontSize: '0.76rem',
                            color: 'var(--text-dim)',
                            maxWidth: '140px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {song.audioUrl || 'Local Audio'}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div
                            className="table-actions"
                            style={{ justifyContent: 'flex-end' }}
                          >
                            <button
                              type="button"
                              className="action-icon-btn preview-play"
                              title="Play / Preview Track"
                              onClick={() => playSong(song, filteredSongs)}
                            >
                              <span>▶</span>
                            </button>
                            <button
                              type="button"
                              className="action-icon-btn edit"
                              title="Edit Track"
                              onClick={() => openEditSong(song)}
                            >
                              <span>✏️</span>
                            </button>
                            <button
                              type="button"
                              className="action-icon-btn delete"
                              title="Delete Track"
                              onClick={() => handleDeleteSong(song)}
                            >
                              <span>🗑️</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ARTISTS */}
      {activeTab === 'artistsTab' && (
        <div className="admin-tab-pane active">
          <div className="admin-toolbar">
            <div className="admin-search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search artists by name..."
                value={artistSearch}
                onChange={(e) => setArtistSearch(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={() => {
                setAddArtistMsg(null);
                setActiveModal('addArtist');
              }}
            >
              <span>＋</span> New Artist
            </button>
          </div>

          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Artist Name</th>
                  <th>Mood Signature</th>
                  <th>Biography</th>
                  <th>Tracks Count</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredArtists.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      style={{
                        textAlign: 'center',
                        padding: '40px',
                        color: 'var(--text-muted)',
                      }}
                    >
                      No artists found.
                    </td>
                  </tr>
                ) : (
                  filteredArtists.map((artist) => (
                    <tr key={artist.id || artist.name}>
                      <td>
                        <div className="table-song-cell">
                          <img
                            src={artist.image || '/images/covers/cover-1.png'}
                            alt={artist.name}
                            className="table-cover-thumb"
                            style={{ borderRadius: '50%' }}
                            onError={(e) => {
                              e.currentTarget.src =
                                '/images/covers/cover-1.png';
                            }}
                          />
                          <div className="table-song-meta">
                            <strong>{artist.name}</strong>
                            <span>Registered Creator</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="table-badge mood-chill">
                          {artist.mood || 'Eclectic'}
                        </span>
                      </td>
                      <td
                        style={{
                          maxWidth: '250px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          color: 'var(--text-muted)',
                          fontSize: '0.82rem',
                        }}
                      >
                        {artist.bio || 'No biography provided.'}
                      </td>
                      <td>
                        <strong>{artist.songCount || 0}</strong> tracks
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div
                          className="table-actions"
                          style={{ justifyContent: 'flex-end' }}
                        >
                          <button
                            type="button"
                            className="action-icon-btn edit"
                            title="Edit Artist"
                            onClick={() => openEditArtist(artist)}
                          >
                            <span>✏️</span>
                          </button>
                          <button
                            type="button"
                            className="action-icon-btn delete"
                            title="Delete Artist"
                            onClick={() => handleDeleteArtist(artist)}
                          >
                            <span>🗑️</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: USERS */}
      {activeTab === 'usersTab' && (
        <div className="admin-tab-pane active">
          <div className="admin-toolbar">
            <p
              style={{
                margin: 0,
                color: 'var(--text-muted)',
                fontSize: '0.9rem',
              }}
            >
              Registered user accounts in MongoDB and their corresponding role
              access privileges.
            </p>
          </div>

          <div className="table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Email Address</th>
                  <th>Assigned Role</th>
                  <th>Account ID</th>
                  <th>Joined Date</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const firstLetter = (u.name || 'U').charAt(0).toUpperCase();
                  const isAdminRole = u.role === 'admin';
                  return (
                    <tr key={u._id || u.id}>
                      <td>
                        <div className="table-song-cell">
                          <div
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '50%',
                              background: isAdminRole ? '#e5a93c' : '#4da8da',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 'bold',
                              color: '#fff',
                            }}
                          >
                            {firstLetter}
                          </div>
                          <div className="table-song-meta">
                            <strong>{u.name}</strong>
                          </div>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        {isAdminRole ? (
                          <span className="role-pill admin">👑 Admin</span>
                        ) : (
                          <span className="role-pill user">🎧 Listener</span>
                        )}
                      </td>
                      <td
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '0.78rem',
                          color: 'var(--text-dim)',
                        }}
                      >
                        {u._id || u.id}
                      </td>
                      <td>
                        {u.createdAt
                          ? new Date(u.createdAt).toLocaleDateString()
                          : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: ADD SONG */}
      {activeModal === 'addSong' && (
        <div
          className="admin-modal-overlay active"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
        >
          <div className="admin-modal">
            <div className="modal-header">
              <h3>🎵 Add New Track to Catalog</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setActiveModal(null)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleAddSongSubmit}>
              <div className="modal-body">
                <div className="modal-form-group">
                  <label>Song Title *</label>
                  <input
                    type="text"
                    className="modal-input"
                    placeholder="e.g. Midnight Horizon"
                    value={addSongForm.title}
                    onChange={(e) =>
                      setAddSongForm((p) => ({ ...p, title: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="modal-row">
                  <div className="modal-form-group">
                    <label>Artist Name *</label>
                    <input
                      type="text"
                      className="modal-input"
                      placeholder="e.g. Luna Waves"
                      value={addSongForm.artist}
                      onChange={(e) =>
                        setAddSongForm((p) => ({
                          ...p,
                          artist: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="modal-form-group">
                    <label>Mood *</label>
                    <select
                      className="modal-select"
                      value={addSongForm.mood}
                      onChange={(e) =>
                        setAddSongForm((p) => ({ ...p, mood: e.target.value }))
                      }
                      required
                    >
                      <option value="">Select mood...</option>
                      <option value="Energetic">Energetic</option>
                      <option value="Calm">Calm</option>
                      <option value="Happy">Happy</option>
                      <option value="Romantic">Romantic</option>
                      <option value="Dreamy">Dreamy</option>
                      <option value="Chill">Chill</option>
                    </select>
                  </div>
                </div>
                <div className="modal-row">
                  <div className="modal-form-group">
                    <label>Energy Level (1-10)</label>
                    <input
                      type="number"
                      className="modal-input"
                      min="1"
                      max="10"
                      value={addSongForm.energy}
                      onChange={(e) =>
                        setAddSongForm((p) => ({
                          ...p,
                          energy: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="modal-form-group">
                    <label>Tempo (BPM 40-220)</label>
                    <input
                      type="number"
                      className="modal-input"
                      min="40"
                      max="220"
                      value={addSongForm.tempo}
                      onChange={(e) =>
                        setAddSongForm((p) => ({ ...p, tempo: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>
                <div className="modal-form-group">
                  <label>Audio File (.mp3, .wav, .m4a)</label>
                  <input
                    type="file"
                    className="modal-input"
                    accept="audio/*"
                    onChange={(e) =>
                      setAddSongForm((p) => ({
                        ...p,
                        audioFile: e.target.files?.[0] || null,
                      }))
                    }
                  />
                  <small style={{ color: 'var(--text-dim)', fontSize: '0.76rem' }}>
                    Or leave empty to use sample audio
                  </small>
                </div>
                <div className="modal-form-group">
                  <label>Cover Artwork Image (optional)</label>
                  <input
                    type="file"
                    className="modal-input"
                    accept="image/*"
                    onChange={(e) =>
                      setAddSongForm((p) => ({
                        ...p,
                        coverFile: e.target.files?.[0] || null,
                      }))
                    }
                  />
                </div>
                {addSongMsg && (
                  <div
                    style={{
                      fontSize: '0.85rem',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      marginTop: '10px',
                      background: addSongMsg.bg,
                      color: addSongMsg.color,
                    }}
                  >
                    {addSongMsg.text}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => setActiveModal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn admin-btn-primary">
                  Save to MongoDB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT SONG */}
      {activeModal === 'editSong' && (
        <div
          className="admin-modal-overlay active"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
        >
          <div className="admin-modal">
            <div className="modal-header">
              <h3>✏️ Update Track Details</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setActiveModal(null)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleEditSongSubmit}>
              <div className="modal-body">
                <div className="modal-form-group">
                  <label>Song Title *</label>
                  <input
                    type="text"
                    className="modal-input"
                    value={editSongForm.title}
                    onChange={(e) =>
                      setEditSongForm((p) => ({ ...p, title: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="modal-row">
                  <div className="modal-form-group">
                    <label>Artist Name *</label>
                    <input
                      type="text"
                      className="modal-input"
                      value={editSongForm.artist}
                      onChange={(e) =>
                        setEditSongForm((p) => ({
                          ...p,
                          artist: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="modal-form-group">
                    <label>Mood *</label>
                    <select
                      className="modal-select"
                      value={editSongForm.mood}
                      onChange={(e) =>
                        setEditSongForm((p) => ({
                          ...p,
                          mood: e.target.value,
                        }))
                      }
                      required
                    >
                      <option value="Energetic">Energetic</option>
                      <option value="Calm">Calm</option>
                      <option value="Happy">Happy</option>
                      <option value="Romantic">Romantic</option>
                      <option value="Dreamy">Dreamy</option>
                      <option value="Chill">Chill</option>
                    </select>
                  </div>
                </div>
                <div className="modal-row">
                  <div className="modal-form-group">
                    <label>Energy Level (1-10)</label>
                    <input
                      type="number"
                      className="modal-input"
                      min="1"
                      max="10"
                      value={editSongForm.energy}
                      onChange={(e) =>
                        setEditSongForm((p) => ({
                          ...p,
                          energy: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <div className="modal-form-group">
                    <label>Tempo (BPM)</label>
                    <input
                      type="number"
                      className="modal-input"
                      min="40"
                      max="220"
                      value={editSongForm.tempo}
                      onChange={(e) =>
                        setEditSongForm((p) => ({
                          ...p,
                          tempo: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                </div>
                <div className="modal-form-group">
                  <label>Replace Cover Artwork (optional)</label>
                  <input
                    type="file"
                    className="modal-input"
                    accept="image/*"
                    onChange={(e) =>
                      setEditSongForm((p) => ({
                        ...p,
                        coverFile: e.target.files?.[0] || null,
                      }))
                    }
                  />
                </div>
                {editSongMsg && (
                  <div
                    style={{
                      fontSize: '0.85rem',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      marginTop: '10px',
                      background: editSongMsg.bg,
                      color: editSongMsg.color,
                    }}
                  >
                    {editSongMsg.text}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => setActiveModal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn admin-btn-primary">
                  Update in MongoDB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD ARTIST */}
      {activeModal === 'addArtist' && (
        <div
          className="admin-modal-overlay active"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
        >
          <div className="admin-modal">
            <div className="modal-header">
              <h3>🎤 Register New Artist</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setActiveModal(null)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleAddArtistSubmit}>
              <div className="modal-body">
                <div className="modal-form-group">
                  <label>Artist Name *</label>
                  <input
                    type="text"
                    className="modal-input"
                    placeholder="e.g. Solar Drift"
                    value={addArtistForm.name}
                    onChange={(e) =>
                      setAddArtistForm((p) => ({ ...p, name: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="modal-form-group">
                  <label>Mood Signature</label>
                  <input
                    type="text"
                    className="modal-input"
                    placeholder="e.g. Chillout / Melodic"
                    value={addArtistForm.mood}
                    onChange={(e) =>
                      setAddArtistForm((p) => ({ ...p, mood: e.target.value }))
                    }
                  />
                </div>
                <div className="modal-form-group">
                  <label>Biography</label>
                  <textarea
                    className="modal-textarea"
                    rows={3}
                    placeholder="Artist biography..."
                    value={addArtistForm.bio}
                    onChange={(e) =>
                      setAddArtistForm((p) => ({ ...p, bio: e.target.value }))
                    }
                  />
                </div>
                <div className="modal-form-group">
                  <label>Profile Image (optional)</label>
                  <input
                    type="file"
                    className="modal-input"
                    accept="image/*"
                    onChange={(e) =>
                      setAddArtistForm((p) => ({
                        ...p,
                        imageFile: e.target.files?.[0] || null,
                      }))
                    }
                  />
                </div>
                {addArtistMsg && (
                  <div
                    style={{
                      fontSize: '0.85rem',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      marginTop: '10px',
                      background: addArtistMsg.bg,
                      color: addArtistMsg.color,
                    }}
                  >
                    {addArtistMsg.text}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => setActiveModal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn admin-btn-primary">
                  Save Artist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT ARTIST */}
      {activeModal === 'editArtist' && (
        <div
          className="admin-modal-overlay active"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveModal(null);
          }}
        >
          <div className="admin-modal">
            <div className="modal-header">
              <h3>✏️ Update Artist Profile</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setActiveModal(null)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleEditArtistSubmit}>
              <div className="modal-body">
                <div className="modal-form-group">
                  <label>Artist Name *</label>
                  <input
                    type="text"
                    className="modal-input"
                    value={editArtistForm.name}
                    onChange={(e) =>
                      setEditArtistForm((p) => ({
                        ...p,
                        name: e.target.value,
                      }))
                    }
                    required
                  />
                </div>
                <div className="modal-form-group">
                  <label>Mood Signature</label>
                  <input
                    type="text"
                    className="modal-input"
                    value={editArtistForm.mood}
                    onChange={(e) =>
                      setEditArtistForm((p) => ({
                        ...p,
                        mood: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="modal-form-group">
                  <label>Biography</label>
                  <textarea
                    className="modal-textarea"
                    rows={3}
                    value={editArtistForm.bio}
                    onChange={(e) =>
                      setEditArtistForm((p) => ({ ...p, bio: e.target.value }))
                    }
                  />
                </div>
                <div className="modal-form-group">
                  <label>Update Avatar (optional)</label>
                  <input
                    type="file"
                    className="modal-input"
                    accept="image/*"
                    onChange={(e) =>
                      setEditArtistForm((p) => ({
                        ...p,
                        imageFile: e.target.files?.[0] || null,
                      }))
                    }
                  />
                </div>
                {editArtistMsg && (
                  <div
                    style={{
                      fontSize: '0.85rem',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      marginTop: '10px',
                      background: editArtistMsg.bg,
                      color: editArtistMsg.color,
                    }}
                  >
                    {editArtistMsg.text}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={() => setActiveModal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn admin-btn-primary">
                  Update Artist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
