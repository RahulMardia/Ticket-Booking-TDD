import { Navigate, Outlet } from 'react-router-dom';

export default function PublicRoute() {
  const token = localStorage.getItem('token');

  if (token) {
    try {
      const storedUser = localStorage.getItem('user');
      const parsed = storedUser ? (JSON.parse(storedUser) as { role?: string }) : null;
      if (parsed?.role === 'admin') {
        return <Navigate to="/admin" replace />;
      }
    } catch {
      // Fallback to user dashboard
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
