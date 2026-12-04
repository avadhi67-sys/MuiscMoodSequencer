import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const objectUrlRef = useRef(null);

  const [songList, setSongList] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  // Refs for stable event listener access
  const songListRef = useRef(songList);
  const currentIndexRef = useRef(currentIndex);
  songListRef.current = songList;
  currentIndexRef.current = currentIndex;

  const resolveAudioSrc = (song) => {
    if (!song) return null;
    if (song.audioUrl && typeof song.audioUrl === 'string') return song.audioUrl;
    if (song.audio && typeof song.audio === 'string') return song.audio;
    if (song.audioFile instanceof Blob || song.file instanceof Blob) {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      objectUrlRef.current = URL.createObjectURL(song.audioFile || song.file);
      return objectUrlRef.current;
    }
    if (typeof song.audioFile === 'string') return song.audioFile;
    return null;
  };

  const playSong = useCallback(
    (song, songs = null) => {
      if (!song) return;

      const listToUse = songs || songListRef.current;
      if (songs) {
        setSongList(songs);
        songListRef.current = songs;
      }

      const idx = listToUse.findIndex(
        (item) => String(item.id) === String(song.id)
      );
      setCurrentIndex(idx);
      currentIndexRef.current = idx;
      setCurrentSong(song);

      const src = resolveAudioSrc(song);
      if (!src) {
        console.error('Audio source missing for song:', song);
        return;
      }

      const audio = audioRef.current;
      if (!audio) return;

      audio.pause();
      audio.src = src;
      audio.currentTime = 0;
      audio.volume = volume;
      setCurrentTime(0);
      setDuration(0);

      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((err) => {
          console.error('Playback error:', err);
          setIsPlaying(false);
        });
    },
    [volume]
  );

  const playNextSong = useCallback(() => {
    const list = songListRef.current;
    if (!list || list.length === 0) return;
    let nextIdx = currentIndexRef.current + 1;
    if (nextIdx >= list.length) nextIdx = 0;
    playSong(list[nextIdx], list);
  }, [playSong]);

  const playPreviousSong = useCallback(() => {
    const list = songListRef.current;
    if (!list || list.length === 0) return;
    let prevIdx = currentIndexRef.current - 1;
    if (prevIdx < 0) prevIdx = list.length - 1;
    playSong(list[prevIdx], list);
  }, [playSong]);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    if (!audio.src) {
      playSong(currentSong, songListRef.current);
      return;
    }

    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error('Resume error:', err));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [currentSong, playSong]);

  const seekSong = useCallback((percent) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const newTime = (Number(percent) / 100) * audio.duration;
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  }, []);

  const changeVolume = useCallback((val) => {
    let v = Number(val);
    if (v > 1) v = v / 100;
    const clamped = Math.max(0, Math.min(1, isNaN(v) ? 1 : v));
    setVolume(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => playNextSong();

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
    };
  }, [playNextSong]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <PlayerContext.Provider
      value={{
        songList,
        setSongList,
        currentSong,
        isPlaying,
        currentTime,
        duration,
        progress,
        volume,
        playSong,
        togglePlayPause,
        playNextSong,
        playPreviousSong,
        seekSong,
        changeVolume,
      }}
    >
      {children}
      <audio ref={audioRef} preload="metadata" />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error('usePlayer must be used inside PlayerProvider');
  }
  return ctx;
}
