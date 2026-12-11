import { Route, Routes, useNavigate } from 'react-router-dom';
import LandingPage from '../pages/LandingPage/LandingPage';
import Login from '../pages/auth/Login';
import AdminLogin from '../pages/auth/AdminLogin';
import Register from '../pages/auth/Register';
import ErrorPage from '../pages/error/ErrorPage';
import ProtectedRoute from '../components/layout/ProtectedRoute';
import PublicRoute from '../components/layout/PublicRoute';
import { useAppDispatch } from '../redux/store';
import { logoutAction } from '../redux/actions/authActions';
import './AppRoutes.css';

function PlaceholderProtectedView({ title }: { title: string }) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logoutAction());
    navigate('/login');
  };

  return (
    <div className="placeholder-page">
      <div className="placeholder-card">
        <h1 className="placeholder-title">{title}</h1>
        <p className="placeholder-desc">
          Authenticated route ready. Full event &amp; booking UI will be added next.
        </p>
        <button type="button" onClick={handleLogout} className="placeholder-logout-btn">
          Logout
        </button>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<PlaceholderProtectedView title="User Dashboard" />} />
        <Route path="/admin" element={<PlaceholderProtectedView title="Admin Dashboard" />} />
      </Route>

      {/* Error & Fallback Routes */}
      <Route path="/error" element={<ErrorPage />} />
      <Route path="*" element={<ErrorPage />} />
    </Routes>
  );
}
