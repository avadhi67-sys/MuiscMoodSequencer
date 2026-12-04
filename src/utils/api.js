// Centralized API configuration and REST service for SonicFlow React

const ENV_API_URL = import.meta.env.VITE_API_BASE_URL || '';

export const API_BASE = ENV_API_URL
  ? ENV_API_URL.trim().replace(/\/$/, '')
  : '';

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('blob:') ||
    url.startsWith('data:')
  ) {
    return url;
  }
  const normalized = url.startsWith('/') ? url : `/${url}`;
  if (!API_BASE) return normalized;
  return `${API_BASE}${normalized}`;
}

export function normalizeSong(s) {
  if (!s) return s;
  return {
    ...s,
    id: s.id || s._id,
    audioUrl: resolveMediaUrl(s.audioUrl),
    imageUrl: resolveMediaUrl(s.imageUrl),
  };
}

export function normalizeArtist(a) {
  if (!a) return a;
  return {
    ...a,
    id: a.id || a._id,
    image: resolveMediaUrl(a.image),
  };
}

export function getToken() {
  return (
    sessionStorage.getItem('sonicflow_jwt') ||
    localStorage.getItem('sonicflow_jwt') ||
    ''
  );
}

export function getAuthHeaders(isJson = true) {
  const headers = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// ============================================
// AUTH API
// ============================================

export async function loginApi(email, password) {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Invalid credentials.');
  }
  return data;
}

export async function registerApi({ name, email, password, role }) {
  const response = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ name, email, password, role }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Registration failed.');
  }
  return data;
}

export async function logoutApi() {
  try {
    await fetch(`${API_BASE}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } catch (e) {
    // ignore network error on logout
  }
}

export async function fetchUsersApi() {
  const response = await fetch(`${API_BASE}/api/auth/users`, {
    headers: getAuthHeaders(true),
    credentials: 'include',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch users.');
  }
  return data.users || [];
}

// ============================================
// SONGS API
// ============================================

export async function fetchSongsApi() {
  try {
    const response = await fetch(`${API_BASE}/api/songs`, {
      headers: getAuthHeaders(true),
      credentials: 'include',
    });
    if (!response.ok) return [];
    const data = await response.json();
    return (data.songs || []).map(normalizeSong);
  } catch (error) {
    console.error('Error fetching songs:', error);
    return [];
  }
}

export async function createSongApi(songOrFormData) {
  const options = {
    method: 'POST',
    credentials: 'include',
  };

  if (songOrFormData instanceof FormData) {
    options.headers = getAuthHeaders(false);
    options.body = songOrFormData;
  } else if (
    songOrFormData.audioFile instanceof File ||
    songOrFormData.audioFile instanceof Blob
  ) {
    const formData = new FormData();
    formData.append('title', songOrFormData.title || '');
    formData.append('artist', songOrFormData.artist || '');
    formData.append('mood', songOrFormData.mood || '');
    formData.append('energy', songOrFormData.energy || 5);
    formData.append('tempo', songOrFormData.tempo || 120);
    formData.append('audio', songOrFormData.audioFile);
    if (songOrFormData.imageFile instanceof File) {
      formData.append('cover', songOrFormData.imageFile);
    } else if (songOrFormData.image) {
      formData.append('imageUrl', songOrFormData.image);
    }
    options.headers = getAuthHeaders(false);
    options.body = formData;
  } else {
    options.headers = getAuthHeaders(true);
    options.body = JSON.stringify({
      title: songOrFormData.title,
      artist: songOrFormData.artist,
      mood: songOrFormData.mood,
      energy: songOrFormData.energy,
      tempo: songOrFormData.tempo,
      audioUrl: songOrFormData.audioUrl || songOrFormData.audio || '',
      imageUrl: songOrFormData.image || songOrFormData.imageUrl || '',
    });
  }

  const response = await fetch(`${API_BASE}/api/songs`, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Failed to save song.');
  }
  return result.song ? normalizeSong(result.song) : true;
}

export async function updateSongApi(id, updateData) {
  const options = {
    method: 'PUT',
    credentials: 'include',
  };

  if (updateData instanceof FormData) {
    options.headers = getAuthHeaders(false);
    options.body = updateData;
  } else {
    options.headers = getAuthHeaders(true);
    options.body = JSON.stringify(updateData);
  }

  const response = await fetch(`${API_BASE}/api/songs/${id}`, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Failed to update song.');
  }
  return result.song ? normalizeSong(result.song) : true;
}

export async function deleteSongApi(id) {
  const response = await fetch(`${API_BASE}/api/songs/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(true),
    credentials: 'include',
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Failed to delete song.');
  }
  return true;
}

// ============================================
// ARTISTS API
// ============================================

export async function fetchArtistsApi() {
  try {
    const response = await fetch(`${API_BASE}/api/artists`, {
      headers: getAuthHeaders(true),
      credentials: 'include',
    });
    if (!response.ok) return [];
    const data = await response.json();
    return (data.artists || []).map(normalizeArtist);
  } catch (error) {
    console.error('Error fetching artists:', error);
    return [];
  }
}

export async function createArtistApi(artistOrFormData) {
  const options = {
    method: 'POST',
    credentials: 'include',
  };

  if (artistOrFormData instanceof FormData) {
    options.headers = getAuthHeaders(false);
    options.body = artistOrFormData;
  } else if (artistOrFormData.imageFile instanceof File) {
    const formData = new FormData();
    formData.append('name', artistOrFormData.name || '');
    formData.append('mood', artistOrFormData.mood || '');
    formData.append('bio', artistOrFormData.bio || '');
    formData.append('image', artistOrFormData.imageFile);
    options.headers = getAuthHeaders(false);
    options.body = formData;
  } else {
    options.headers = getAuthHeaders(true);
    options.body = JSON.stringify({
      name: artistOrFormData.name,
      mood: artistOrFormData.mood || '',
      bio: artistOrFormData.bio || '',
      image: artistOrFormData.image || '',
    });
  }

  const response = await fetch(`${API_BASE}/api/artists`, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Failed to save artist profile.');
  }
  return result.artist ? normalizeArtist(result.artist) : true;
}

export async function updateArtistApi(id, updateData) {
  const options = {
    method: 'PUT',
    credentials: 'include',
  };

  if (updateData instanceof FormData) {
    options.headers = getAuthHeaders(false);
    options.body = updateData;
  } else {
    options.headers = getAuthHeaders(true);
    options.body = JSON.stringify(updateData);
  }

  const response = await fetch(`${API_BASE}/api/artists/${id}`, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Failed to update artist.');
  }
  return result.artist ? normalizeArtist(result.artist) : true;
}

export async function deleteArtistApi(idOrName) {
  let targetId = idOrName;
  if (!/^[0-9a-fA-F]{24}$/.test(idOrName)) {
    const artists = await fetchArtistsApi();
    const found = artists.find(
      (a) => a.name.toLowerCase() === idOrName.toLowerCase()
    );
    if (found && found.id) targetId = found.id;
  }

  const response = await fetch(`${API_BASE}/api/artists/${targetId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(true),
    credentials: 'include',
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Failed to delete artist.');
  }
  return true;
}

// ============================================
// STATS API
// ============================================

export async function fetchStatsApi() {
  const response = await fetch(`${API_BASE}/api/stats`, {
    headers: getAuthHeaders(true),
    credentials: 'include',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to load stats.');
  }
  return data.stats || {};
}
