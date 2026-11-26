import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../services/authContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-lavender">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-brand-purple/20 border-t-brand-pink animate-spin" />
          <p className="text-sm font-medium text-brand-purple">Verifying SheRoute session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
