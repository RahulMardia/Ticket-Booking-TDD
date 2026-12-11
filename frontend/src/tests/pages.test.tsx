// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../redux/store';
import AppRoutes from '../routes/AppRoutes';

const renderAtRoute = (initialEntry: string) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </Provider>,
  );

describe('Landing, Auth, Error & Fallback Pages', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders the Landing Page at "/"', () => {
    renderAtRoute('/');
    expect(screen.getByText(/Book Unforgettable/i)).toBeInTheDocument();
    expect(screen.getAllByText(/StagePass/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /Sign In/i })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: /Create Account/i })).toHaveAttribute(
      'href',
      '/register',
    );
  });

  it('renders the Login Page at "/login"', () => {
    renderAtRoute('/login');
    expect(screen.getByText(/Login to your account/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
  });

  it('renders the Register Page at "/register"', () => {
    renderAtRoute('/register');
    expect(screen.getByText(/Create an account/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
  });

  it('renders the Admin Login Page at "/admin/login"', () => {
    renderAtRoute('/admin/login');
    expect(screen.getByText(/Admin Portal Login/i)).toBeInTheDocument();
  });

  it('renders the Error Page at "/error"', () => {
    renderAtRoute('/error');
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText(/Page Not Found/i)).toBeInTheDocument();
  });

  it('renders the fallback Error Page for unknown routes', () => {
    renderAtRoute('/some-non-existent-route');
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Home/i })).toHaveAttribute('href', '/');
  });
});
