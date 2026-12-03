import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner label="Verifying secure session..." />;
  }

  if (!user) {
    return <Navigate to={role === 'admin' ? '/login?role=admin' : '/login'} replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/team'} replace />;
  }

  return children;
}
