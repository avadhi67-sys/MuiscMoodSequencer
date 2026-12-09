// Cover helpers, formatting, and SonicFlow Harmonic Mood Sequencing Engine

export const CUSTOM_COVERS = [
  '/images/covers/cover-1.png',
  '/images/covers/cover-2.png',
  '/images/covers/cover-3.png',
  '/images/covers/cover-4.png',
  '/images/covers/cover-5.png',
];

export function getSongCoverImage(song) {
  if (!song) return CUSTOM_COVERS[0];

  if (
    song.imageUrl &&
    typeof song.imageUrl === 'string' &&
    song.imageUrl.trim() !== ''
  ) {
    return song.imageUrl;
  }

  if (
    song.image &&
    typeof song.image === 'string' &&
    song.image.trim() !== ''
  ) {
    return song.image;
  }

  const key = `${song.id || ''}_${song.title || ''}_${song.artist || ''}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash << 5) - hash + key.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % CUSTOM_COVERS.length;
  return CUSTOM_COVERS[index];
}

export function formatTime(seconds) {
  if (!seconds || !isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const secondsRemaining = Math.floor(seconds % 60);
  return `${minutes}:${String(secondsRemaining).padStart(2, '0')}`;
}

// ============================================
// HARMONIC MOOD SEQUENCER ENGINE
// ============================================

const moodGroups = {
  calm: ['calm', 'peaceful', 'chill', 'dreamy'],
  romantic: ['romantic', 'love'],
  happy: ['happy', 'upbeat', 'joyful'],
  energetic: ['energetic', 'excited', 'party', 'powerful'],
  sad: ['sad', 'melancholic', 'emotional'],
  dark: ['dark', 'intense'],
};

export function getMoodGroup(mood) {
  const value = String(mood || '').toLowerCase().trim();
  for (const group in moodGroups) {
    if (moodGroups[group].includes(value)) {
      return group;
    }
  }
  return value;
}

export function calculateMoodScore(currentSong, nextSong) {
  const currentMood = getMoodGroup(currentSong.mood);
  const nextMood = getMoodGroup(nextSong.mood);

  if (currentMood === nextMood) return 1;

  const relatedPairs = [
    ['calm', 'romantic'],
    ['romantic', 'happy'],
    ['happy', 'energetic'],
    ['sad', 'romantic'],
    ['energetic', 'happy'],
    ['dark', 'energetic'],
  ];

  for (const pair of relatedPairs) {
    if (pair.includes(currentMood) && pair.includes(nextMood)) {
      return 0.75;
    }
  }
  return 0.35;
}

export function calculateEnergyScore(currentSong, nextSong) {
  const currentEnergy = Number(currentSong.energy);
  const nextEnergy = Number(nextSong.energy);
  const difference = Math.abs(currentEnergy - nextEnergy);

  if (difference === 0) return 1;
  if (difference === 1) return 0.9;
  if (difference === 2) return 0.75;
  if (difference === 3) return 0.55;
  if (difference === 4) return 0.3;
  return 0.1;
}

export function calculateTempoScore(currentSong, nextSong) {
  const currentTempo = Number(currentSong.tempo);
  const nextTempo = Number(nextSong.tempo);
  const difference = Math.abs(currentTempo - nextTempo);
  return Math.max(0, 1 - difference / 100);
}

export function calculateTransitionScore(currentSong, nextSong) {
  const moodScore = calculateMoodScore(currentSong, nextSong);
  const energyScore = calculateEnergyScore(currentSong, nextSong);
  const tempoScore = calculateTempoScore(currentSong, nextSong);
  return moodScore * 0.4 + energyScore * 0.4 + tempoScore * 0.2;
}

export function rankSongs(currentSong, songs) {
  const ranked = songs.map((song) => {
    const moodScore = calculateMoodScore(currentSong, song);
    const energyScore = calculateEnergyScore(currentSong, song);
    const tempoScore = calculateTempoScore(currentSong, song);
    const score = calculateTransitionScore(currentSong, song);
    return { song, score, moodScore, energyScore, tempoScore };
  });

  ranked.sort((a, b) => b.score - a.score);
  return ranked;
}

function chooseNextSong(currentSong, songs) {
  const ranked = rankSongs(currentSong, songs);
  if (ranked.length === 0) return null;

  const topCount = Math.min(3, ranked.length);
  const topSongs = ranked.slice(0, topCount);
  const random = Math.random();

  if (random < 0.6) return topSongs[0];
  if (random < 0.85 && topSongs.length > 1) return topSongs[1];
  return topSongs[Math.min(2, topSongs.length - 1)];
}

export function createMoodFlow(startingSong, availableSongs) {
  if (!startingSong || !availableSongs || availableSongs.length === 0) {
    return [];
  }

  const flow = [
    {
      song: startingSong,
      score: 1,
      moodScore: 1,
      energyScore: 1,
      tempoScore: 1,
    },
  ];

  let remainingSongs = availableSongs.filter(
    (song) => String(song.id) !== String(startingSong.id)
  );
  let currentSong = startingSong;

  while (remainingSongs.length > 0) {
    const next = chooseNextSong(currentSong, remainingSongs);
    if (!next) break;

    flow.push({
      song: next.song,
      score: next.score,
      moodScore: next.moodScore,
      energyScore: next.energyScore,
      tempoScore: next.tempoScore,
    });

    currentSong = next.song;
    remainingSongs = remainingSongs.filter(
      (song) => String(song.id) !== String(next.song.id)
    );
  }

  return flow;
}
