import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SessionSplash } from '../ui/Feedback';

// Campus Cart is members-only: every marketplace page sits behind this guard.
// It is a UX guard; the backend still verifies the JWT on every protected API call.
export default function ProtectedRoute() {
  const { isAuthenticated, loading, loggedOut } = useAuth();
  const location = useLocation();
  // While a stored token is being verified, show a neutral splash instead of flashing the login page
  if (loading) return <SessionSplash />;
  if (!isAuthenticated) {
    const from = location.pathname + location.search;
    // Remember where the person was going so login can take them back there.
    // Not after an intentional logout, and not for the home page itself.
    const state = !loggedOut && from !== '/' ? { from } : undefined;
    return <Navigate to="/login" replace state={state} />;
  }
  return <Outlet />;
}

// Login/Register screens: signed-in people go straight to the marketplace
export function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <SessionSplash />;
  return isAuthenticated ? <Navigate to={location.state?.from || '/'} replace /> : <Outlet />;
}
