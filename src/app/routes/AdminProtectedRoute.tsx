import { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useApp } from '../context/AppContext';

export default function AdminProtectedRoute({ children }: { children: ReactNode }) {
  const { user, userData: profile, loading } = useApp();
  
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
    </div>
  );
  
  if (!user) return <Navigate to="/admin/login" replace />;
  if (profile?.role !== 'admin') return <Navigate to="/" replace />;
  
  return <>{children}</>;
}
