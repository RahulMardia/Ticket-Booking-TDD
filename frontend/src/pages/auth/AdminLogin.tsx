import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthCardLayout from '@/components/layout/AuthCardLayout';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { adminLoginAction } from '@/redux/actions/authActions';
import './AuthForm.css';

const AdminLogin = () => {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { isLoading, error } = useAppSelector((state) => state.common);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isSuccess = await dispatch(adminLoginAction(email, password));
    if (isSuccess) {
      navigate('/admin');
    }
  };

  return (
    <AuthCardLayout
      title="Admin Portal Login"
      description="Secure access for Event Administrators"
      footerText="Not an admin?"
      footerLinkText="User Login"
      footerLinkTo="/login"
      buttonText={isLoading ? 'Authenticating...' : 'Login as Admin'}
      isLoading={isLoading}
      onSubmit={handleSubmit}
    >
      {error && (
        <div role="alert" className="auth-error-alert">
          {error}
        </div>
      )}

      <div className="auth-field">
        <Label htmlFor="admin-email">Admin Email</Label>
        <Input
          id="admin-email"
          type="email"
          placeholder="admin@ticketbooking.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading}
          className="auth-input"
        />
      </div>

      <div className="auth-field">
        <Label htmlFor="admin-password">Admin Password</Label>
        <Input
          id="admin-password"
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

export default AdminLogin;
