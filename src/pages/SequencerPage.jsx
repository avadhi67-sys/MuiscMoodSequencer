import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { usePlayer } from '../context/PlayerContext';
import { fetchSongsApi } from '../utils/api';
import { getSongCoverImage, createMoodFlow } from '../utils/musicHelpers';
import '../styles/sequencer.css';

export default function SequencerPage() {
  const [searchParams] = useSearchParams();
  const {
    currentSong,
    isPlaying,
    playSong,
    togglePlayPause,
    playNextSong,
    playPreviousSong,
  } = usePlayer();

  const [songs, setSongs] = useState([]);
  const [selectedSongId, setSelectedSongId] = useState('');
  const [flow, setFlow] = useState([]);
  const [flowStatus, setFlowStatus] = useState(
    'Select a track to build your flow'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [showGraphModal, setShowGraphModal] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchSongsApi().then((data) => {
      if (!mounted) return;
      setSongs(data);

      const startId = searchParams.get('startId');
      const targetMood = searchParams.get('mood');

      let initial = null;
      if (startId) {
        initial = data.find((s) => String(s.id) === String(startId));
      } else if (targetMood) {
        initial = data.find(
          (s) => (s.mood || '').toLowerCase() === targetMood.toLowerCase()
        );
      }

      if (initial) {
        setSelectedSongId(String(initial.id));
        const generated = createMoodFlow(initial, data);
        setFlow(generated);
        setFlowStatus(`${generated.length} songs • Flow ready`);
      }
    });
    return () => {
      mounted = false;
    };
  }, [searchParams]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowGraphModal(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const selectedSong = useMemo(
    () => songs.find((s) => String(s.id) === String(selectedSongId)) || null,
    [songs, selectedSongId]
  );

  const flowSongList = useMemo(() => flow.map((item) => item.song), [flow]);

  const handleGenerateFlow = () => {
    if (!selectedSong) {
      alert('Please select a starting song first.');
      return;
    }
    setFlowStatus('Analyzing your music...');
    setIsGenerating(true);

    setTimeout(() => {
      const generated = createMoodFlow(selectedSong, songs);
      setFlow(generated);
      setFlowStatus(`${generated.length} songs • Flow ready`);
      setIsGenerating(false);
    }, 450);
  };

  const handleSmartShuffle = () => {
    if (songs.length === 0) {
      alert('Add songs to your library first.');
      return;
    }

    let anchor = selectedSong;
    if (!anchor) {
      anchor = songs[Math.floor(Math.random() * songs.length)];
      setSelectedSongId(String(anchor.id));
    }

    setFlowStatus('Smart Shuffle is thinking...');
    setIsGenerating(true);

    setTimeout(() => {
      const generated = createMoodFlow(anchor, songs);
      setFlow(generated);
      setFlowStatus(`${generated.length} songs • Smart Flow ready`);
      setIsGenerating(false);
    }, 450);
  };

  const handlePlayFlow = () => {
    if (flow.length > 0) {
      const list = flow.map((f) => f.song);
      playSong(list[0], list);
      return;
    }

    let anchor = selectedSong || songs[0];
    if (!anchor) {
      alert('Please add songs to your library first.');
      return;
    }
    setSelectedSongId(String(anchor.id));
    const generated = createMoodFlow(anchor, songs);
    setFlow(generated);
    setFlowStatus(`${generated.length} songs • Playing flow`);
    const list = generated.map((f) => f.song);
    playSong(list[0], list);
  };

  const handleOpenGraph = () => {
    const targetList = flow.length > 0 ? flowSongList : songs;
    if (targetList.length === 0) {
      alert(
        'Add songs to your library or generate a mood flow to view the analysis graph.'
      );
      return;
    }
    setShowGraphModal(true);
  };

  const graphAnalysis = useMemo(() => {
    const isFlowActive = flow.length > 0;
    const list = isFlowActive ? flowSongList : songs;
    if (list.length === 0) return null;

    let totalEnergy = 0;
    let totalBPM = 0;
    const moodCounts = {};

    list.forEach((s) => {
      totalEnergy += Number(s.energy) || 5;
      totalBPM += Number(s.tempo) || 120;
      const m = s.mood || 'Unknown';
      moodCounts[m] = (moodCounts[m] || 0) + 1;
    });

    const avgEnergy = (totalEnergy / list.length).toFixed(1);
    const avgBPM = Math.round(totalBPM / list.length);

    let avgMatchScore = 96;
    if (isFlowActive) {
      const totalScore = flow.reduce(
        (acc, item) => acc + (Number(item.score) || 0.9),
        0
      );
      avgMatchScore = Math.round((totalScore / flow.length) * 100);
    }

    // SVG Coordinates
    const width = 720;
    const height = 220;
    const paddingLeft = 55;
    const paddingRight = 40;
    const paddingTop = 25;
    const paddingBottom = 35;
    const plotWidth = width - paddingLeft - paddingRight;
    const plotHeight = height - paddingTop - paddingBottom;
    const count = list.length;
    const stepX = count > 1 ? plotWidth / (count - 1) : plotWidth / 2;

    let minBPM = Infinity;
    let maxBPM = -Infinity;
    list.forEach((s) => {
      const bpm = Number(s.tempo) || 120;
      if (bpm < minBPM) minBPM = bpm;
      if (bpm > maxBPM) maxBPM = bpm;
    });
    if (minBPM === maxBPM) {
      minBPM = Math.max(40, minBPM - 20);
      maxBPM += 20;
    }

    const energyPoints = [];
    const tempoPoints = [];

    list.forEach((song, i) => {
      const x = paddingLeft + (count > 1 ? i * stepX : plotWidth / 2);
      const energyVal = Math.max(1, Math.min(10, Number(song.energy) || 5));
      const energyY =
        paddingTop + plotHeight - ((energyVal - 1) / 9) * plotHeight;
      energyPoints.push({ x, y: energyY, val: energyVal, song });

      const tempoVal = Number(song.tempo) || 120;
      const tempoRatio = Math.max(
        0,
        Math.min(1, (tempoVal - minBPM) / (maxBPM - minBPM || 1))
      );
      const tempoY = paddingTop + plotHeight - tempoRatio * plotHeight;
      tempoPoints.push({ x, y: tempoY, val: tempoVal, song });
    });

    const energyPathD = energyPoints
      .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
      .join(' ');
    const tempoPathD = tempoPoints
      .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
      .join(' ');

    const moodDist = Object.entries(moodCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([mood, cnt]) => ({
        mood,
        pct: Math.round((cnt / list.length) * 100),
      }));

    return {
      isFlowActive,
      count: list.length,
      avgEnergy,
      avgBPM,
      avgMatchScore,
      width,
      height,
      paddingLeft,
      paddingRight,
      gridY1: paddingTop,
      gridY2: paddingTop + plotHeight / 2,
      gridY3: paddingTop + plotHeight,
      energyPoints,
      tempoPoints,
      energyPathD,
      tempoPathD,
      moodDist,
    };
  }, [flow, flowSongList, songs]);

  const activeCover = currentSong ? getSongCoverImage(currentSong) : null;

  return (
    <Layout>
      <section className="sequencer-header">
        <span className="section-tag">MOOD SEQUENCING ENGINE</span>
        <h1>
          Your music, <span>connected by mood.</span>
        </h1>
        <p>
          Choose a starting track and SonicFlow will calculate optimal acoustic
          pathways based on emotional resonance, energy velocity, and tempo
          continuity.
        </p>
      </section>

      <section className="flow-builder">
        <div className="flow-start-card">
          <span className="card-tag">FLOW ORIGIN</span>
          <h2>Select Starting Track</h2>
          <p className="card-description">
            SonicFlow uses this track&apos;s mood, energy, and BPM as the anchor
            for the sequence.
          </p>

          <div className="song-selector-group">
            <label htmlFor="songSelector">Starting Track</label>
            <select
              id="songSelector"
              value={selectedSongId}
              onChange={(e) => setSelectedSongId(e.target.value)}
            >
              <option value="">
                {songs.length === 0
                  ? 'No songs available'
                  : 'Select a starting song'}
              </option>
              {songs.map((song) => (
                <option key={song.id} value={song.id}>
                  {song.title} — {song.artist}
                </option>
              ))}
            </select>

            <div className="selected-song">
              {selectedSong ? (
                <>
                  <div className="selected-cover">
                    <img
                      src={getSongCoverImage(selectedSong)}
                      alt={selectedSong.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: 'inherit',
                      }}
                    />
                  </div>
                  <div>
                    <strong>{selectedSong.title || 'Untitled'}</strong>
                    <span>
                      {selectedSong.artist || 'Unknown Artist'} •{' '}
                      {selectedSong.tempo || 0} BPM •{' '}
                      {selectedSong.mood || 'Unknown'} • Energy{' '}
                      {selectedSong.energy || 0}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="selected-cover">♪</div>
                  <div className="selected-meta">
                    <strong>Choose a song above</strong>
                    <span>Will be the starting anchor for your flow</span>
                  </div>
                </>
              )}
            </div>

            <div className="flow-buttons">
              <button
                type="button"
                className="primary-button"
                onClick={handleGenerateFlow}
                disabled={isGenerating}
              >
                <span>✦</span> Generate Mood Flow
              </button>
              <button
                type="button"
                className="primary-button"
                style={{ background: '#FCF0D6' }}
                onClick={handlePlayFlow}
              >
                <span>▶</span> Play Sequence
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={handleSmartShuffle}
                disabled={isGenerating}
              >
                <span>⤨</span> Smart Shuffle
              </button>
              <button
                type="button"
                className="secondary-button"
                title="Show Mood Analysis Graph"
                onClick={handleOpenGraph}
              >
                <span>📊</span> Mood Graph
              </button>
            </div>
          </div>
        </div>

        <div className="flow-analysis-card">
          <span className="card-tag">ACOUSTIC WEIGHTS</span>
          <h2>How Your Flow is Built</h2>
          <p>
            Every sequential transition score is derived from three core
            dimensions:
          </p>

          <div className="factor-list">
            <div className="factor-item">
              <div className="factor-icon">✦</div>
              <div>
                <strong>Mood Alignment (40%)</strong>
                <span>
                  Ensures emotional harmony and prevents tonal friction.
                </span>
              </div>
            </div>

            <div className="factor-item">
              <div className="factor-icon">⚡</div>
              <div>
                <strong>Energy Delta (40%)</strong>
                <span>
                  Maintains smooth intensity curves without sudden spikes.
                </span>
              </div>
            </div>

            <div className="factor-item">
              <div className="factor-icon">↗</div>
              <div>
                <strong>Tempo Continuity (20%)</strong>
                <span>Harmonizes BPM transitions between tracks.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="generated-section">
        <div className="generated-header">
          <div>
            <span className="section-tag">TRANSITION TIMELINE</span>
            <h2>Harmonic Path Sequence</h2>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <div className="flow-status">{flowStatus}</div>
            {flow.length > 0 && (
              <button
                type="button"
                className="primary-button"
                style={{ padding: '6px 14px', fontSize: '11.5px' }}
                onClick={handlePlayFlow}
              >
                <span>▶</span> Play Flow
              </button>
            )}
            <button
              type="button"
              className="secondary-button"
              style={{ padding: '6px 12px', fontSize: '11.5px' }}
              onClick={handleOpenGraph}
            >
              <span>📊</span> Analysis Graph
            </button>
          </div>
        </div>

        <div id="generatedFlow">
          {flow.length === 0 ? (
            <div className="empty-flow">
              <div className="empty-icon">♪</div>
              <h3>No flow generated yet</h3>
              <p>
                Pick a track from your library and click &quot;Generate Mood
                Flow&quot; to see the transition map.
              </p>
            </div>
          ) : (
            flow.map((item, index) => {
              const song = item.song;
              const score = Math.round(item.score * 100);
              const isActive =
                currentSong && String(currentSong.id) === String(song.id);
              const coverUrl = getSongCoverImage(song);

              return (
                <div
                  key={song.id}
                  className={`flow-item${isActive ? ' active-playing' : ''}`}
                  style={{ animationDelay: `${index * 0.08}s` }}
                  onClick={() => playSong(song, flowSongList)}
                >
                  <div className="flow-number">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className="flow-cover">
                    <img
                      src={coverUrl}
                      alt={song.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: 'inherit',
                      }}
                    />
                  </div>
                  <div className="flow-song-info">
                    <strong>{song.title}</strong>
                    <span>{song.artist}</span>
                  </div>
                  <div className="flow-meta">
                    <span>{song.tempo} BPM</span>
                    <span>{song.mood}</span>
                    <span>Energy {song.energy}</span>
                  </div>
                  <div className="transition-score">
                    {index === 0 ? (
                      <>
                        <strong>START</strong>
                        <span>starting point</span>
                      </>
                    ) : (
                      <>
                        <strong>{score}%</strong>
                        <span>
                          Mood {Math.round(item.moodScore * 100)}% • Energy{' '}
                          {Math.round(item.energyScore * 100)}% • BPM{' '}
                          {Math.round(item.tempoScore * 100)}%
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    className="flow-item-play-btn"
                    title="Play track"
                  >
                    {isActive && isPlaying ? '❚❚' : '▶'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* MOOD ANALYSIS GRAPH MODAL */}
      {showGraphModal && graphAnalysis && (
        <div
          className="mood-graph-modal-overlay"
          style={{ display: 'flex' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGraphModal(false);
          }}
        >
          <div className="mood-graph-modal">
            <div className="mood-graph-header">
              <div>
                <h3>Mood &amp; Acoustic Flow Analysis</h3>
                <p>
                  Trajectory curves, energy dynamics, and mood resonance
                  distribution
                </p>
              </div>
              <button
                type="button"
                className="mood-graph-close"
                aria-label="Close graph"
                onClick={() => setShowGraphModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="mood-graph-body">
              <div className="mood-metrics-row">
                <div className="mood-metric-card">
                  <span>Flow Tracks</span>
                  <strong>{graphAnalysis.count}</strong>
                </div>
                <div className="mood-metric-card">
                  <span>Avg Energy</span>
                  <strong>{graphAnalysis.avgEnergy} / 10</strong>
                </div>
                <div className="mood-metric-card">
                  <span>Avg Tempo</span>
                  <strong>{graphAnalysis.avgBPM} BPM</strong>
                </div>
                <div className="mood-metric-card">
                  <span>Harmonic Score</span>
                  <strong>{graphAnalysis.avgMatchScore}%</strong>
                </div>
              </div>

              <div className="graph-card">
                <div className="graph-card-header">
                  <h4>Acoustic Flow Trajectory</h4>
                  <div className="graph-legend">
                    <div className="legend-item">
                      <span className="legend-dot legend-energy" />
                      <span>Energy (1-10)</span>
                    </div>
                    <div className="legend-item">
                      <span className="legend-dot legend-tempo" />
                      <span>Tempo (BPM)</span>
                    </div>
                  </div>
                </div>
                <div className="graph-svg-container">
                  <svg
                    viewBox={`0 0 ${graphAnalysis.width} ${graphAnalysis.height}`}
                    preserveAspectRatio="none"
                    style={{ width: '100%', height: '100%' }}
                  >
                    <line
                      x1={graphAnalysis.paddingLeft}
                      y1={graphAnalysis.gridY1}
                      x2={graphAnalysis.width - graphAnalysis.paddingRight}
                      y2={graphAnalysis.gridY1}
                      stroke="var(--border)"
                      strokeDasharray="3,3"
                      strokeWidth="1"
                    />
                    <line
                      x1={graphAnalysis.paddingLeft}
                      y1={graphAnalysis.gridY2}
                      x2={graphAnalysis.width - graphAnalysis.paddingRight}
                      y2={graphAnalysis.gridY2}
                      stroke="var(--border)"
                      strokeDasharray="3,3"
                      strokeWidth="1"
                    />
                    <line
                      x1={graphAnalysis.paddingLeft}
                      y1={graphAnalysis.gridY3}
                      x2={graphAnalysis.width - graphAnalysis.paddingRight}
                      y2={graphAnalysis.gridY3}
                      stroke="var(--border)"
                      strokeDasharray="3,3"
                      strokeWidth="1"
                    />

                    <text
                      x={graphAnalysis.paddingLeft - 8}
                      y={graphAnalysis.gridY1 + 4}
                      fontSize="10"
                      fontWeight="700"
                      fill="var(--text-dim)"
                      textAnchor="end"
                    >
                      10 (Peak)
                    </text>
                    <text
                      x={graphAnalysis.paddingLeft - 8}
                      y={graphAnalysis.gridY2 + 4}
                      fontSize="10"
                      fontWeight="700"
                      fill="var(--text-dim)"
                      textAnchor="end"
                    >
                      5
                    </text>
                    <text
                      x={graphAnalysis.paddingLeft - 8}
                      y={graphAnalysis.gridY3 + 4}
                      fontSize="10"
                      fontWeight="700"
                      fill="var(--text-dim)"
                      textAnchor="end"
                    >
                      1 (Chill)
                    </text>

                    <path
                      d={graphAnalysis.tempoPathD}
                      fill="none"
                      stroke="#BFBFDB"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                    <path
                      d={graphAnalysis.energyPathD}
                      fill="none"
                      stroke="#FCF0D6"
                      strokeWidth="3"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />

                    {graphAnalysis.tempoPoints.map((p, idx) => (
                      <circle
                        key={`t-${idx}`}
                        cx={p.x}
                        cy={p.y}
                        r="4.5"
                        fill="#BFBFDB"
                        stroke="var(--bg-surface)"
                        strokeWidth="1.5"
                        style={{ cursor: 'pointer' }}
                      >
                        <title>{`${p.song.title} • ${p.val} BPM`}</title>
                      </circle>
                    ))}

                    {graphAnalysis.energyPoints.map((p, idx) => (
                      <g key={`e-${idx}`} style={{ cursor: 'pointer' }}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="6"
                          fill="#FCF0D6"
                          stroke="var(--bg-surface)"
                          strokeWidth="2"
                        />
                        <text
                          x={p.x}
                          y={graphAnalysis.height - 10}
                          fontSize="10"
                          fontWeight="800"
                          fill="var(--text-dim)"
                          textAnchor="middle"
                        >
                          #{idx + 1}
                        </text>
                        <title>{`${p.song.title} (${
                          p.song.artist || 'Unknown'
                        })\nMood: ${p.song.mood || 'N/A'}\nEnergy: ${
                          p.val
                        }/10\nTempo: ${p.song.tempo || 0} BPM`}</title>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>

              <div className="graph-card">
                <div className="graph-card-header">
                  <h4>Mood Resonance Breakdown</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                    {graphAnalysis.isFlowActive
                      ? 'Across active sequenced flow'
                      : 'Across full music catalog'}
                  </span>
                </div>
                <div className="mood-distribution-list">
                  {graphAnalysis.moodDist.map((row) => (
                    <div key={row.mood} className="mood-dist-row">
                      <div className="mood-dist-label">{row.mood}</div>
                      <div className="mood-dist-bar-track">
                        <div
                          className="mood-dist-bar-fill"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <div className="mood-dist-count">{row.pct}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOW PLAYER BAR */}
      <section className="flow-player">
        <div className="now-playing">
          <div className="player-cover">
            {activeCover ? (
              <img
                src={activeCover}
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
          <div>
            <span className="now-playing-tag">CURRENT TRACK</span>
            <strong>{currentSong ? currentSong.title : 'Your Flow'}</strong>
            <small>{currentSong ? currentSong.artist : 'Ready to play'}</small>
          </div>
        </div>

        <div className="player-controls">
          <button
            type="button"
            className="control-button"
            title="Previous"
            onClick={playPreviousSong}
          >
            ◀
          </button>
          <button
            type="button"
            className="play-button"
            title={isPlaying ? 'Pause' : 'Play'}
            onClick={togglePlayPause}
          >
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <button
            type="button"
            className="control-button"
            title="Next"
            onClick={playNextSong}
          >
            ▶
          </button>
        </div>

        <div className="player-info">
          <div className="info-pill">
            <span>MOOD</span>
            <strong>{currentSong?.mood || '—'}</strong>
          </div>
          <div className="info-pill">
            <span>ENERGY</span>
            <strong>
              {currentSong?.energy ? `${currentSong.energy}/10` : '—'}
            </strong>
          </div>
        </div>
      </section>
    </Layout>
  );
}
