import { Route, Routes } from 'react-router-dom';
import LandingPage from '../pages/LandingPage/LandingPage';
import Login from '../pages/auth/Login';
import AdminLogin from '../pages/auth/AdminLogin';
import Register from '../pages/auth/Register';
import Dashboard from '../pages/user/Dashboard';
import MyBookings from '../pages/user/MyBookings';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AddEvent from '../pages/admin/AddEvent';
import EditEvent from '../pages/admin/EditEvent';
import ErrorPage from '../pages/error/ErrorPage';
import ProtectedRoute from '../components/layout/ProtectedRoute';
import PublicRoute from '../components/layout/PublicRoute';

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
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/events/new" element={<AddEvent />} />
        <Route path="/admin/events/edit/:id" element={<EditEvent />} />
      </Route>

      {/* Error & Fallback Routes */}
      <Route path="/error" element={<ErrorPage />} />
      <Route path="*" element={<ErrorPage />} />
    </Routes>
  );
}
