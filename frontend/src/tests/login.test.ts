// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { loginAction } from '../redux/actions/authActions';
import commonReducer from '../redux/reducer/commonReducer';
import * as apiService from '../lib/apiService';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('Login Redux Action', () => {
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

  it('logs in user successfully, stores token and user data', async () => {
    const mockUser = { _id: '1', name: 'Rahul', email: 'rahul@test.com', role: 'user' };
    const mockResult = { success: true, token: 'fake-token-123', data: mockUser };

    vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue(mockResult);

    const isSuccess = await store.dispatch(loginAction('rahul@test.com', 'Password123') as never);

    expect(isSuccess).toBe(true);
    expect(localStorage.getItem('token')).toBe('fake-token-123');
    expect(store.getState().common.isLoading).toBe(false);
    expect(store.getState().common.userData?.name).toBe('Rahul');
  });

  it('sets error state and returns false when login fails', async () => {
    vi.spyOn(apiService, 'makeAPIRequest').mockRejectedValue({
      response: { data: { message: 'Invalid email or password' } },
    });

    const isSuccess = await store.dispatch(loginAction('rahul@test.com', 'wrong') as never);

    expect(isSuccess).toBe(false);
    expect(store.getState().common.error).toBe('Invalid email or password');
    expect(localStorage.getItem('token')).toBeNull();
  });
});
