import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PlayerProvider } from './context/PlayerContext';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import UserDashboardPage from './pages/UserDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import LibraryPage from './pages/LibraryPage';
import ArtistsPage from './pages/ArtistsPage';
import AddSongPage from './pages/AddSongPage';
import AddArtistPage from './pages/AddArtistPage';
import SequencerPage from './pages/SequencerPage';
import SearchPage from './pages/SearchPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PlayerProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/login.html" element={<Navigate to="/login" replace />} />

            <Route path="/signup" element={<SignupPage />} />
            <Route path="/signup.html" element={<Navigate to="/signup" replace />} />

            <Route
              path="/user-dashboard"
              element={
                <ProtectedRoute>
                  <UserDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user-dashboard.html"
              element={<Navigate to="/user-dashboard" replace />}
            />

            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin-dashboard.html"
              element={<Navigate to="/admin-dashboard" replace />}
            />

            <Route
              path="/library"
              element={
                <ProtectedRoute>
                  <LibraryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/library.html"
              element={<Navigate to="/library" replace />}
            />

            <Route
              path="/artists"
              element={
                <ProtectedRoute>
                  <ArtistsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/artists.html"
              element={<Navigate to="/artists" replace />}
            />

            <Route
              path="/add-song"
              element={
                <ProtectedRoute requireAdmin>
                  <AddSongPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-song.html"
              element={<Navigate to="/add-song" replace />}
            />

            <Route
              path="/add-artist"
              element={
                <ProtectedRoute requireAdmin>
                  <AddArtistPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-artist.html"
              element={<Navigate to="/add-artist" replace />}
            />

            <Route
              path="/sequencer"
              element={
                <ProtectedRoute>
                  <SequencerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sequencer.html"
              element={<Navigate to="/sequencer" replace />}
            />

            <Route
              path="/search"
              element={
                <ProtectedRoute>
                  <SearchPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/search.html"
              element={<Navigate to="/search" replace />}
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PlayerProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
