import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Login from './Login';
import { AuthShell } from '@/components/AuthShell';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <AuthShell title="Opening ExamMaster AI" subtitle="Checking your session…"><div role="status" className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /></AuthShell>;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />;
}
