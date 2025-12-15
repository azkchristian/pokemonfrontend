import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { trainerId } = useAuth();
  if (!trainerId) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export default ProtectedRoute;
