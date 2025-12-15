import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const RootRedirect = () => {
  const { trainerId } = useAuth();
  if (!trainerId) return <Navigate to="/login" replace />;
  return <Navigate to="/boxes" replace />;
};

export default RootRedirect;
