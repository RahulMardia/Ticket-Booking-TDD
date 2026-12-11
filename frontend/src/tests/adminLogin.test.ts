// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { adminLoginAction } from '../redux/actions/authActions';
import commonReducer from '../redux/reducer/commonReducer';
import * as apiService from '../lib/apiService';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('Admin Login Redux Action', () => {
  let store: ReturnType<typeof configureStore<{ common: ReturnType<typeof commonReducer> }>>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        common: commonReducer,
      },
    });
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('logs in admin user successfully', async () => {
    const mockAdmin = { _id: '10', name: 'Admin', email: 'admin@ticketbooking.com', role: 'admin' };
    vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      token: 'admin-token-123',
      data: mockAdmin,
    });

    const isSuccess = await store.dispatch(
      adminLoginAction('admin@ticketbooking.com', 'Admin@123') as never,
    );

    expect(isSuccess).toBe(true);
    expect(localStorage.getItem('token')).toBe('admin-token-123');
    expect(store.getState().common.userData?.role).toBe('admin');
  });

  it('rejects non-admin user on admin login', async () => {
    const mockUser = { _id: '2', name: 'Regular User', role: 'user' };
    vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      token: 'user-token-123',
      data: mockUser,
    });

    const isSuccess = await store.dispatch(
      adminLoginAction('user@test.com', 'Password123') as never,
    );

    expect(isSuccess).toBe(false);
    expect(localStorage.getItem('token')).toBeNull();
    expect(store.getState().common.error).toMatch(/administrator privileges/i);
  });
});
