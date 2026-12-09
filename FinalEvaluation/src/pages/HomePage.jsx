import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { fetchSongsApi } from '../utils/api';
import '../styles/home.css';

const RADAR_DATA = {
  chill: {
    title: 'Chill Harmonic Anchor',
    desc: 'Low energy baseline (70-95 BPM). Transitioning from Chill to Dreamy yields a 99% Harmonic Match with sub-bass frequency alignment.',
    compatibility: '99% to Dreamy • 92% to Happy',
  },
  dreamy: {
    title: 'Dreamy Melodic Gateway',
    desc: 'Mid-tempo ambient trajectory (90-110 BPM). Acts as the ideal tonal bridge between relaxed chillout and vibrant daytime rhythms.',
    compatibility: '98% to Happy • 95% to Chill',
  },
  happy: {
    title: 'Happy Euphoric Elevation',
    desc: "Uplifting major key progressions (110-126 BPM). Prepares the listener's nervous system for high-energy dance sequences.",
    compatibility: '97% to Energetic • 94% to Dreamy',
  },
  energetic: {
    title: 'Energetic Peak Dynamics',
    desc: 'Driving high-tempo rhythm (126-145 BPM). SonicFlow locks consecutive key signatures to maintain momentum without fatigue.',
    compatibility: '96% to Happy • 90% to Focus',
  },
};

const INITIAL_WAVES = [
  { h: '24px', delay: '0.1s' },
  { h: '48px', delay: '0.2s' },
  { h: '36px', delay: '0.15s' },
  { h: '64px', delay: '0.3s' },
  { h: '82px', delay: '0.25s' },
  { h: '52px', delay: '0.35s' },
  { h: '96px', delay: '0.4s' },
  { h: '70px', delay: '0.1s' },
  { h: '85px', delay: '0.3s' },
  { h: '40px', delay: '0.2s' },
  { h: '60px', delay: '0.45s' },
  { h: '32px', delay: '0.25s' },
];

const SPARKLE_SYMBOLS = ['✦', '★', '✨', '♪', '♫', '✸', '◆'];

export default function HomePage() {
  const { user, isAuthenticated, justAuthenticated, clearJustAuthenticated } =
    useAuth();
  const navigate = useNavigate();

  const [metrics, setMetrics] = useState({
    totalSongs: 0,
    dominantMood: 'Chill',
    avgBpm: 120,
    flowScore: 98,
  });

  const [studioMood, setStudioMood] = useState('Chill');
  const [studioEnergy, setStudioEnergy] = useState(6);
  const [activeRadar, setActiveRadar] = useState('chill');
  const [waves, setWaves] = useState(INITIAL_WAVES);

  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationPhase, setCelebrationPhase] = useState('init'); // 'init' | 'show' | 'hide'
  const [sparkles] = useState(() =>
    Array.from({ length: 20 }, (_, i) => ({
      symbol: SPARKLE_SYMBOLS[i % SPARKLE_SYMBOLS.length],
      left: `${8 + ((i * 37) % 84)}%`,
      top: `${10 + ((i * 23) % 55)}%`,
      fontSize: `${16 + ((i * 7) % 18)}px`,
      delay: `${(i * 0.035).toFixed(2)}s`,
      duration: `${0.85 + ((i * 3) % 5) * 0.09}s`,
    }))
  );

  const mainRef = useRef(null);

  // Welcome Celebration on fresh login/signup
  useEffect(() => {
    if (!justAuthenticated) return;
    clearJustAuthenticated();
    setShowCelebration(true);

    const t1 = setTimeout(() => setCelebrationPhase('show'), 60);
    const t2 = setTimeout(() => setCelebrationPhase('hide'), 1450);
    const t3 = setTimeout(() => setShowCelebration(false), 1780);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [justAuthenticated, clearJustAuthenticated]);

  // Load live library metrics
  useEffect(() => {
    let mounted = true;
    fetchSongsApi().then((songs) => {
      if (!mounted) return;
      const total = songs.length;
      if (total === 0) {
        setMetrics({
          totalSongs: 0,
          dominantMood: 'Chill',
          avgBpm: 120,
          flowScore: 98,
        });
        return;
      }

      const moodCounts = {};
      let totalBpm = 0;
      let validBpm = 0;
      songs.forEach((s) => {
        const m = (s.mood || 'Chill').trim();
        moodCounts[m] = (moodCounts[m] || 0) + 1;
        const bpm = parseInt(s.tempo, 10) || 0;
        if (bpm > 0) {
          totalBpm += bpm;
          validBpm++;
        }
      });

      let topMood = 'Chill';
      let maxCount = 0;
      Object.entries(moodCounts).forEach(([m, c]) => {
        if (c > maxCount) {
          maxCount = c;
          topMood = m;
        }
      });

      const avgBpm = validBpm > 0 ? Math.round(totalBpm / validBpm) : 118;
      const flowScore = Math.min(99, Math.max(88, 85 + total * 2));

      setMetrics({
        totalSongs: total,
        dominantMood: topMood,
        avgBpm,
        flowScore,
      });
    });

    return () => {
      mounted = false;
    };
  }, []);

  // Scroll reveal animations
  useEffect(() => {
    const configs = [
      { selector: '.hero-content', animation: 'scroll-reveal-left' },
      { selector: '.hero-showcase', animation: 'scroll-reveal-right' },
      { selector: '.metrics-ribbon', animation: 'scroll-reveal-scale' },
      { selector: '.section-block', animation: 'scroll-reveal' },
      { selector: '.flow-studio-card', animation: 'scroll-reveal-scale' },
      { selector: '.harmonic-matrix-card', animation: 'scroll-reveal' },
      { selector: '.comparison-card:nth-child(1)', animation: 'scroll-reveal-left' },
      { selector: '.comparison-card:nth-child(2)', animation: 'scroll-reveal-right' },
      { selector: '.mood-card', animation: 'scroll-reveal', stagger: true },
      { selector: '.pipeline-step', animation: 'scroll-reveal', stagger: true },
    ];

    configs.forEach((cfg) => {
      const elements = document.querySelectorAll(cfg.selector);
      elements.forEach((el, idx) => {
        el.classList.add(cfg.animation);
        if (cfg.stagger) {
          el.classList.add(`stagger-delay-${(idx % 4) + 1}`);
        }
      });
    });

    const animated = document.querySelectorAll(
      '.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale'
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('scroll-active');
          } else if (entry.boundingClientRect.top > window.innerHeight) {
            entry.target.classList.remove('scroll-active');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    animated.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const computeStudioPredictions = () => {
    let baseBpm = 105;
    let matchScore = 95;
    switch (studioMood.toLowerCase()) {
      case 'happy':
        baseBpm = 110 + studioEnergy * 2.5;
        matchScore = 96;
        break;
      case 'chill':
        baseBpm = 75 + studioEnergy * 2.0;
        matchScore = 98;
        break;
      case 'energetic':
        baseBpm = 124 + studioEnergy * 2.0;
        matchScore = 98;
        break;
      case 'dreamy':
        baseBpm = 88 + studioEnergy * 1.8;
        matchScore = 97;
        break;
      case 'focus':
        baseBpm = 80 + studioEnergy * 1.5;
        matchScore = 97;
        break;
      default:
        break;
    }
    const minBpm = Math.max(60, Math.round(baseBpm - 5));
    const maxBpm = Math.round(baseBpm + 5);
    return {
      matchScore,
      bpmRange: `${minBpm} - ${maxBpm} BPM`,
    };
  };

  const { matchScore, bpmRange } = computeStudioPredictions();
  const radarInfo = RADAR_DATA[activeRadar] || RADAR_DATA.chill;

  const handleModulateWaves = () => {
    setWaves((prev) =>
      prev.map((w) => ({
        ...w,
        h: `${Math.min(100, Math.max(30, Math.floor(Math.random() * 80) + 20))}px`,
      }))
    );
  };

  const handleLaunchFlow = () => {
    const targetUrl = `/sequencer?mood=${encodeURIComponent(
      studioMood
    )}&energy=${studioEnergy}`;
    if (!isAuthenticated) {
      navigate(
        `/login?redirect=${encodeURIComponent(targetUrl)}&msg=login_required`
      );
    } else {
      navigate(targetUrl);
    }
  };

  return (
    <Layout showQuotes>
      {showCelebration && (
        <>
          <div
            className={`aesthetic-welcome-pill${
              celebrationPhase === 'show'
                ? ' show'
                : celebrationPhase === 'hide'
                ? ' hide'
                : ''
            }`}
          >
            <span className="welcome-pill-sparkle">✦</span>
            <div className="welcome-pill-content">
              <span className="welcome-pill-title">
                Welcome back, <strong>{user?.name || 'Music Explorer'}</strong>
              </span>
              <span className="welcome-pill-sub">
                <span className="welcome-pulse-dot" /> Studio Synchronized
              </span>
            </div>
            <span className="welcome-pill-wave">≋</span>
          </div>

          <div
            className={`aesthetic-sparkles-wrapper${
              celebrationPhase === 'hide' ? ' fade-out' : ''
            }`}
          >
            {sparkles.map((sp, idx) => (
              <span
                key={idx}
                className="aesthetic-sparkle-item"
                style={{
                  left: sp.left,
                  top: sp.top,
                  fontSize: sp.fontSize,
                  animationDelay: sp.delay,
                  animationDuration: sp.duration,
                }}
              >
                {sp.symbol}
              </span>
            ))}
          </div>
        </>
      )}

      {/* HERO SECTION */}
      <section
        ref={mainRef}
        className={`hero${showCelebration ? ' hero-aura-active' : ''}`}
      >
        <div className="hero-vinyl-bg" aria-hidden="true">
          <div className="hero-vinyl-disk">
            <div className="vinyl-grooves" />
            <div className="vinyl-sheen" />
            <div className="vinyl-center-label">
              <span className="vinyl-icon">✦</span>
              <span className="vinyl-brand">SONICFLOW</span>
              <div className="vinyl-spindle" />
            </div>
          </div>
          <div className="hero-vinyl-glow" />
        </div>

        <div className="hero-content">
          <div className="hero-badge">
            <span className="pulse-dot" />
            SMART MOOD SEQUENCING ENGINE
          </div>
          <h1>
            Music that seamlessly
            <br />
            <span>moves with you.</span>
          </h1>
          <p>
            SonicFlow analyzes your library through{' '}
            <strong>mood, energy, and tempo</strong> to generate harmonic
            playlist sequences where every track naturally flows into the next.
          </p>

          <div className="hero-buttons">
            <Link to="/user-dashboard" className="primary-button">
              <span>🎧</span> User Dashboard
            </Link>
            <Link
              to="/admin-dashboard"
              className="secondary-button"
              style={{
                borderColor: 'rgba(229, 169, 60, 0.4)',
                color: '#e5a93c',
              }}
            >
              <span>👑</span> Admin Dashboard
            </Link>
            <Link to="/sequencer" className="secondary-button">
              <span>✦</span> Mood Sequencer
            </Link>
            <Link to="/library" className="secondary-button">
              Library
            </Link>
          </div>

          <div className="hero-stats">
            <div className="stat-item">
              <strong id="heroTotalSongs">{metrics.totalSongs} Tracks</strong>
              <span>In Library</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <strong>100%</strong>
              <span>Harmonic Match</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <strong>Zero</strong>
              <span>Abrupt Transitions</span>
            </div>
          </div>
        </div>

        {/* Interactive Spectrum Visualizer Showcase */}
        <div className="hero-showcase">
          <div
            className="showcase-card"
            title="Click to modulate audio spectrum"
            onClick={handleModulateWaves}
          >
            <div className="showcase-header">
              <div className="track-badge">Engine Active</div>
              <div className="bpm-indicator">128 BPM</div>
            </div>

            <div className="visual-wave">
              {waves.map((w, idx) => (
                <span
                  key={idx}
                  style={{ '--h': w.h, '--delay': w.delay }}
                />
              ))}
            </div>

            <div className="showcase-footer">
              <div className="track-info-mini">
                <strong>Dreamy Odyssey</strong>
                <span>Atmospheric • Energy 7/10</span>
              </div>
              <div className="match-score">
                <span>Transition Score</span>
                <strong>99% Match</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE LIBRARY METRICS BAR */}
      <div className="metrics-ribbon">
        <div className="metric-card">
          <div className="metric-icon">♫</div>
          <div className="metric-info">
            <span>Stored Tracks</span>
            <strong>{metrics.totalSongs}</strong>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">⚡</div>
          <div className="metric-info">
            <span>Dominant Vibe</span>
            <strong>{metrics.dominantMood}</strong>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">⏱</div>
          <div className="metric-info">
            <span>Average Tempo</span>
            <strong>{metrics.avgBpm} BPM</strong>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon">✦</div>
          <div className="metric-info">
            <span>Flow Index</span>
            <strong>{metrics.flowScore}%</strong>
          </div>
        </div>
        <div className="metric-action">
          <div className="engine-live-badge">
            <span className="live-dot" />
            <span>HARMONIC ENGINE ACTIVE</span>
          </div>
        </div>
      </div>

      {/* INSTANT FLOW STUDIO */}
      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="section-tag">QUICK MIX STUDIO</span>
            <h2>Instant Mood Flow Generator</h2>
          </div>
          <Link to="/sequencer" className="section-link">
            Advanced sequencer →
          </Link>
        </div>

        <div className="flow-studio-card">
          <div className="studio-grid">
            <div className="studio-controls">
              <h3>1. Select Desired Emotion & Energy</h3>
              <p>
                Adjust the vibe parameters below. SonicFlow instantly computes
                the harmonic transition profile.
              </p>

              <div className="flow-mood-pills">
                {[
                  { mood: 'Chill', icon: '☾' },
                  { mood: 'Happy', icon: '☀' },
                  { mood: 'Energetic', icon: '⚡' },
                  { mood: 'Dreamy', icon: '✦' },
                  { mood: 'Focus', icon: '◎' },
                ].map((item) => (
                  <button
                    key={item.mood}
                    type="button"
                    className={`flow-mood-pill${
                      studioMood === item.mood ? ' active' : ''
                    }`}
                    onClick={() => setStudioMood(item.mood)}
                  >
                    <span className="pill-icon">{item.icon}</span> {item.mood}
                  </button>
                ))}
              </div>

              <div className="studio-slider-wrap">
                <div className="slider-header">
                  <span>Target Energy Level</span>
                  <strong>{studioEnergy}/10</strong>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={studioEnergy}
                  className="studio-range-input"
                  onChange={(e) => setStudioEnergy(parseInt(e.target.value, 10))}
                />
              </div>
            </div>

            <div className="studio-predictions">
              <div className="prediction-item">
                <span>Predicted Continuity</span>
                <strong className="highlight-red">{matchScore}%</strong>
              </div>
              <div className="prediction-item">
                <span>Target Tempo Window</span>
                <strong>{bpmRange}</strong>
              </div>
              <div className="prediction-item">
                <span>Harmonic Curve</span>
                <strong>Linear Ramp</strong>
              </div>
              <button
                type="button"
                className="btn-launch-flow"
                onClick={handleLaunchFlow}
              >
                <span>✦</span> Launch Custom Mood Flow
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* HARMONIC TRANSITION RADAR */}
      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="section-tag">THE ALGORITHM</span>
            <h2>Harmonic Transition Matrix</h2>
          </div>
        </div>

        <div className="harmonic-matrix-card">
          <div className="radar-grid">
            <div className="radar-nodes">
              {[
                { key: 'chill', label: '☾ Chillout', bpm: '75-95 BPM' },
                { key: 'dreamy', label: '✦ Dreamy', bpm: '90-110 BPM' },
                { key: 'happy', label: '☀ Happy', bpm: '110-126 BPM' },
                { key: 'energetic', label: '⚡ Energetic', bpm: '126-145 BPM' },
              ].map((node) => (
                <div
                  key={node.key}
                  className={`radar-mood-node${
                    activeRadar === node.key ? ' active' : ''
                  }`}
                  onMouseEnter={() => setActiveRadar(node.key)}
                  onClick={() => setActiveRadar(node.key)}
                >
                  <div className="node-header">
                    <span className="node-title">{node.label}</span>
                    <span className="node-bpm">{node.bpm}</span>
                  </div>
                  <div className="node-spectrum" />
                </div>
              ))}
            </div>

            <div className="radar-detail-box">
              <h4>{radarInfo.title}</h4>
              <p>{radarInfo.desc}</p>
              <div className="radar-compat-tag">{radarInfo.compatibility}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ENGINE COMPARISON */}
      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="section-tag">INTELLIGENCE</span>
            <h2>Why SonicFlow is Different</h2>
          </div>
        </div>

        <div className="comparison-grid">
          <div className="comparison-card">
            <span className="comp-badge legacy">Standard Shuffle</span>
            <h3>Randomized Playlist Playback</h3>
            <ul className="comparison-list">
              <li>
                <span className="icon-bad">✕</span> Jarring ±50 BPM tempo
                collisions
              </li>
              <li>
                <span className="icon-bad">✕</span> Emotional whiplash between
                energetic and melancholy
              </li>
              <li>
                <span className="icon-bad">✕</span> Incompatible key harmonics
                causing cognitive friction
              </li>
              <li>
                <span className="icon-bad">✕</span> Constant need to manually
                skip songs
              </li>
            </ul>
          </div>

          <div className="comparison-card highlight">
            <span className="comp-badge sonic">SonicFlow Engine</span>
            <h3>Harmonic Acoustic Trajectory</h3>
            <ul className="comparison-list">
              <li>
                <span className="icon-good">✓</span> Seamless tempo gradients
                with subtle BPM step locks
              </li>
              <li>
                <span className="icon-good">✓</span> Mood-continuity vectors
                that preserve mental flow state
              </li>
              <li>
                <span className="icon-good">✓</span> Adaptive energy ramping
                tailored to your day
              </li>
              <li>
                <span className="icon-good">✓</span> Zero abrupt stops or
                jarring emotional shifts
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* MOOD EXPLORER SECTION */}
      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="section-tag">VIBE EXPLORER</span>
            <h2>Explore by Emotion</h2>
          </div>
          <Link to="/search" className="section-link">
            Explore all vibes →
          </Link>
        </div>

        <div className="mood-grid">
          <Link to="/search?mood=Happy" className="mood-card happy">
            <div className="mood-icon">☀</div>
            <div className="mood-info">
              <h3>Happy</h3>
              <p>Bright, upbeat & euphoric</p>
            </div>
            <span className="mood-arrow">→</span>
          </Link>

          <Link to="/search?mood=Chill" className="mood-card chill">
            <div className="mood-icon">☾</div>
            <div className="mood-info">
              <h3>Chill</h3>
              <p>Calm, lo-fi & peaceful</p>
            </div>
            <span className="mood-arrow">→</span>
          </Link>

          <Link to="/search?mood=Energetic" className="mood-card energetic">
            <div className="mood-icon">⚡</div>
            <div className="mood-info">
              <h3>Energetic</h3>
              <p>High tempo, powerful & driving</p>
            </div>
            <span className="mood-arrow">→</span>
          </Link>

          <Link to="/search?mood=Dreamy" className="mood-card dreamy">
            <div className="mood-icon">✦</div>
            <div className="mood-info">
              <h3>Dreamy</h3>
              <p>Atmospheric, spacious & melodic</p>
            </div>
            <span className="mood-arrow">→</span>
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS PIPELINE */}
      <section className="section-block">
        <div className="section-heading">
          <div>
            <span className="section-tag">ARCHITECTURE</span>
            <h2>The SonicFlow transition engine</h2>
          </div>
        </div>

        <div className="flow-pipeline">
          <div className="pipeline-step">
            <div className="step-num">01</div>
            <h3>Add Music</h3>
            <p>
              Import songs with custom metadata including mood, energy level
              (1-10), and BPM tempo.
            </p>
          </div>
          <div className="pipeline-divider" />
          <div className="pipeline-step">
            <div className="step-num">02</div>
            <h3>Feature Analysis</h3>
            <p>
              Each track is mapped into an acoustic vector space comparing tonal
              and tempo differences.
            </p>
          </div>
          <div className="pipeline-divider" />
          <div className="pipeline-step">
            <div className="step-num">03</div>
            <h3>Sequential Pathing</h3>
            <p>
              Our algorithm constructs smooth harmonic transition trajectories
              without abrupt energy shocks.
            </p>
          </div>
          <div className="pipeline-divider" />
          <div className="pipeline-step">
            <div className="step-num">04</div>
            <h3>Seamless Journey</h3>
            <p>
              Listen to an uninterrupted flow of tracks curated for your current
              emotional state.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <div className="footer-top">
          <div className="footer-brand-col">
            <div className="footer-brand">
              <div className="footer-brand-icon">♪</div>
              <h2>
                Sonic<span>Flow</span>
              </h2>
            </div>
            <p className="footer-tagline">
              Harmonic mood sequencing engineered for uninterrupted acoustic &
              emotional journeys.
            </p>
            <div className="footer-status-pill">
              <span className="footer-status-dot" />
              <span>Acoustic Engine Operational</span>
            </div>
          </div>

          <div className="footer-links-grid">
            <div className="footer-col">
              <h4>Navigation</h4>
              <ul>
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/library">Music Library</Link>
                </li>
                <li>
                  <Link to="/sequencer">Mood Sequencer</Link>
                </li>
                <li>
                  <Link to="/artists">Artists</Link>
                </li>
                <li>
                  <Link to="/search">Search Catalog</Link>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Studio Tools</h4>
              <ul>
                <li>
                  <Link to="/add-song">Import Track</Link>
                </li>
                <li>
                  <Link to="/add-artist">Register Artist</Link>
                </li>
                <li>
                  <Link to="/sequencer">Smart Shuffle</Link>
                </li>
                <li>
                  <Link to="/sequencer">Harmonic Matrix</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-copyright">
            © 2026 <strong>SonicFlow</strong>. All rights reserved. Crafted for
            pure musical momentum.
          </div>
          <button
            type="button"
            className="footer-back-to-top"
            title="Back to Top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <span>Back to Top</span> ↑
          </button>
        </div>
      </footer>
    </Layout>
  );
}
