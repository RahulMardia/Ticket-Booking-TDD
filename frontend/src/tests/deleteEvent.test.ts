// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { deleteEventAction } from '../redux/actions/eventActions';
import commonReducer from '../redux/reducer/commonReducer';
import * as apiService from '../lib/apiService';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('deleteEventAction Redux Action', () => {
  let store: ReturnType<typeof configureStore<{ common: ReturnType<typeof commonReducer> }>>;

  beforeEach(() => {
    store = configureStore({ reducer: { common: commonReducer } });
    vi.clearAllMocks();
  });

  it('deletes an event successfully', async () => {
    vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      data: { _id: 'e1' },
    });

    const result = await store.dispatch(deleteEventAction('e1') as never);
    expect(result).toEqual({ _id: 'e1' });
  });
});
