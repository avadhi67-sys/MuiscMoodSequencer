import { usePlayer } from '../context/PlayerContext';
import { formatTime, getSongCoverImage } from '../utils/musicHelpers';
import '../styles/library.css';

export default function MusicPlayer({
  defaultTitle = 'Your Flow',
  defaultArtist = 'Select a track to play',
}) {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    progress,
    volume,
    togglePlayPause,
    playNextSong,
    playPreviousSong,
    seekSong,
    changeVolume,
  } = usePlayer();

  const coverUrl = currentSong ? getSongCoverImage(currentSong) : null;

  return (
    <div className="music-player" id="musicPlayer">
      <div className="player-song">
        <div className="player-cover" id="playerCover">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={currentSong?.title || 'Track'}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: 'inherit',
                display: 'block',
              }}
            />
          ) : (
            '♪'
          )}
        </div>
        <div className="player-song-info">
          <strong id="playerTitle">
            {currentSong ? currentSong.title : defaultTitle}
          </strong>
          <span id="playerArtist">
            {currentSong ? currentSong.artist : defaultArtist}
          </span>
        </div>
      </div>

      <div className="player-center">
        <div className="player-buttons">
          <button
            type="button"
            className="player-control"
            id="previousButton"
            title="Previous Track"
            onClick={playPreviousSong}
          >
            ◀
          </button>
          <button
            type="button"
            className="player-play"
            id="playPauseButton"
            title={isPlaying ? 'Pause' : 'Play'}
            onClick={togglePlayPause}
          >
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <button
            type="button"
            className="player-control"
            id="nextButton"
            title="Next Track"
            onClick={playNextSong}
          >
            ▶
          </button>
        </div>

        <div className="player-progress-container">
          <span id="currentTime">{formatTime(currentTime)}</span>
          <input
            type="range"
            id="playerProgress"
            min="0"
            max="100"
            step="0.1"
            value={progress}
            onChange={(e) => seekSong(e.target.value)}
          />
          <span id="duration">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="player-volume">
        <span>🔊</span>
        <input
          type="range"
          id="playerVolume"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => changeVolume(e.target.value)}
        />
      </div>
    </div>
  );
}
