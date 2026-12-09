import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const dest = `${location.pathname}${location.search}`;
    const msg = requireAdmin ? 'admin_required' : 'login_required';
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(dest)}&msg=${msg}`}
        replace
      />
    );
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/user-dashboard" replace />;
  }

  return children;
}
