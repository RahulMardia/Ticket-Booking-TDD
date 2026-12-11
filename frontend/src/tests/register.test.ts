// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { registerAction } from '../redux/actions/authActions';
import commonReducer from '../redux/reducer/commonReducer';
import * as apiService from '../lib/apiService';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('Register Redux Action', () => {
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

  it('registers user successfully and saves token', async () => {
    const mockUser = { _id: '1', name: 'Rahul', email: 'rahul@test.com', role: 'user' };
    vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      token: 'reg-token-123',
      data: mockUser,
    });

    const res = await store.dispatch(
      registerAction('Rahul', 'rahul@test.com', 'Password123') as never,
    );

    expect(res).toBe(true);
    expect(localStorage.getItem('token')).toBe('reg-token-123');
    expect(store.getState().common.userData?.email).toBe('rahul@test.com');
  });

  it('sets error when registration fails on existing email', async () => {
    vi.spyOn(apiService, 'makeAPIRequest').mockRejectedValue({
      response: { data: { message: 'Email already exists' } },
    });

    const res = await store.dispatch(registerAction('Test', 'test@test.com', '123') as never);

    expect(res).toBe(false);
    expect(store.getState().common.error).toBe('Email already exists');
  });
});
