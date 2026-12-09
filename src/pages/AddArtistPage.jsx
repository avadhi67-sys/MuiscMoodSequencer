import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { createArtistApi } from '../utils/api';
import '../styles/add-song.css';
import '../styles/artists.css';

export default function AddArtistPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageName, setImageName] = useState('Click to choose artist image');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ text: 'Please select a valid image file.', type: 'error' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({
        text: 'Image size should be less than 5MB.',
        type: 'error',
      });
      return;
    }

    setImageFile(file);
    setImageName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreviewUrl(ev.target?.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setMessage({ text: 'Please enter the artist name.', type: 'error' });
      return;
    }

    setSubmitting(true);
    setMessage({ text: 'Saving artist profile to MongoDB...', type: '' });

    try {
      await createArtistApi({
        name: cleanName,
        bio: bio.trim(),
        image: previewUrl || '',
        imageFile,
      });

      setMessage({
        text: '✓ Artist profile saved successfully!',
        type: 'success',
      });
      setName('');
      setBio('');
      setImageFile(null);
      setPreviewUrl('');

      setTimeout(() => {
        navigate('/artists');
      }, 900);
    } catch (err) {
      setMessage({
        text: err.message || 'Failed to save artist profile.',
        type: 'error',
      });
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <section className="add-song-header">
        <span className="section-tag">CREATOR REGISTRY</span>
        <h1>
          Add an artist to <span>your collection.</span>
        </h1>
        <p className="section-description">
          Register musical creators with custom profile artwork and signature
          mood profiles.
        </p>
      </section>

      <section className="add-song-container">
        <div className="form-card">
          <div className="form-header">
            <div className="form-icon">🎤</div>
            <div>
              <h2>Artist Profile Details</h2>
              <p>Enter the creator information and upload avatar artwork</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="artistNameInput">Artist Name</label>
              <input
                type="text"
                id="artistNameInput"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="artistBio">
                Artist Bio &amp; Musical Style (Optional)
              </label>
              <input
                type="text"
                id="artistBio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Artist Profile Image (Card Artwork)</label>
              <div className="artist-image-preview-container">
                <div className="artist-image-preview">
                  {previewUrl ? (
                    <img src={previewUrl} alt="Artist Preview" />
                  ) : (
                    <span>🎤</span>
                  )}
                </div>
                <label
                  htmlFor="artistImageFile"
                  className="audio-upload"
                  style={{ flex: 1, margin: 0, padding: '14px 18px' }}
                >
                  <div className="upload-icon">📷</div>
                  <div className="upload-text">
                    <strong>{imageName}</strong>
                    <span>Supports JPG, PNG, WEBP, GIF</span>
                  </div>
                  <input
                    type="file"
                    id="artistImageFile"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageChange}
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="add-song-button"
              disabled={submitting}
            >
              <span>＋</span>{' '}
              {submitting ? 'Saving Artist...' : 'Save Artist to Catalog'}
            </button>

            {message.text && (
              <div
                className={`form-message ${message.type}`}
                style={{ display: 'block' }}
              >
                {message.text}
              </div>
            )}
          </form>
        </div>

        <div className="info-card">
          <div className="info-header">
            <h2>Artist Intelligence</h2>
            <p>How creator profiles integrate with SonicFlow</p>
          </div>

          <div className="factor-guide">
            <div className="factor-card">
              <div className="factor-icon">🖼️</div>
              <div>
                <strong>Custom Card Artwork</strong>
                <span>
                  Your uploaded image renders directly inside the discography
                  card and track drawers.
                </span>
              </div>
            </div>

            <div className="factor-card">
              <div className="factor-icon">♫</div>
              <div>
                <strong>Automatic Track Linking</strong>
                <span>
                  Tracks imported with this artist&apos;s name will
                  automatically link to this profile.
                </span>
              </div>
            </div>

            <div className="factor-card">
              <div className="factor-icon">✦</div>
              <div>
                <strong>Mood Alignment</strong>
                <span>
                  SonicFlow sequences playlist paths by factoring in the
                  creator&apos;s harmonic signatures.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
