import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthCardLayout from '@/components/layout/AuthCardLayout';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { loginAction } from '@/redux/actions/authActions';
import './AuthForm.css';

const Login = () => {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { isLoading, error } = useAppSelector((state) => state.common);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isSuccess = await dispatch(loginAction(email, password));
    if (isSuccess) {
      navigate('/dashboard');
    }
  };

  return (
    <AuthCardLayout
      title="Login to your account"
      description="Enter your email below to browse events and book tickets"
      footerText="Don't have an account?"
      footerLinkText="Sign Up"
      footerLinkTo="/register"
      buttonText={isLoading ? 'Logging in...' : 'Login'}
      isLoading={isLoading}
      onSubmit={handleSubmit}
    >
      {error && (
        <div role="alert" className="auth-error-alert">
          {error}
        </div>
      )}

      <div className="auth-field">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading}
          className="auth-input"
        />
      </div>

      <div className="auth-field">
        <div className="auth-label-row">
          <Label htmlFor="password">Password</Label>
          <Link to="/admin/login" className="auth-admin-link">
            Admin Login
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading}
          className="auth-input"
        />
      </div>
    </AuthCardLayout>
  );
};

export default Login;
