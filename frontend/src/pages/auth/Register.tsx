import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthCardLayout from '@/components/layout/AuthCardLayout';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { registerAction } from '@/redux/actions/authActions';
import './AuthForm.css';

const Register = () => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.common);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isSuccess = await dispatch(registerAction(name, email, password));
    if (isSuccess) {
      navigate('/dashboard');
    }
  };

  return (
    <AuthCardLayout
      title="Create an account"
      description="Enter your details below to start booking upcoming events"
      footerText="Already have an account?"
      footerLinkText="Login"
      footerLinkTo="/login"
      buttonText={isLoading ? 'Creating Account...' : 'Create Account'}
      isLoading={isLoading}
      onSubmit={handleSubmit}
    >
      {error && (
        <div role="alert" className="auth-error-alert">
          {error}
        </div>
      )}

      <div className="auth-field">
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          type="text"
          placeholder="Rahul Sharma"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isLoading}
          className="auth-input"
        />
      </div>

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
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="Min 6 chars with letter & number"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading}
          className="auth-input"
        />
      </div>
    </AuthCardLayout>
  );
};

export default Register;
