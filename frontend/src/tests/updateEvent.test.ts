// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { updateEventAction } from '../redux/actions/eventActions';
import commonReducer from '../redux/reducer/commonReducer';
import * as apiService from '../lib/apiService';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('updateEventAction Redux Action', () => {
  let store: ReturnType<typeof configureStore<{ common: ReturnType<typeof commonReducer> }>>;

  beforeEach(() => {
    store = configureStore({ reducer: { common: commonReducer } });
    vi.clearAllMocks();
  });

  it('updates event details successfully', async () => {
    const updated = { _id: 'e1', eventCode: 'EVT-1', name: 'Updated Concert', ticketPrice: 1800 };
    vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      data: updated,
    });

    const result = await store.dispatch(
      updateEventAction('e1', { name: 'Updated Concert', ticketPrice: 1800 }) as never,
    );

    expect(result).toEqual(updated);
  });

  it('sets error state when update fails', async () => {
    vi.spyOn(apiService, 'makeAPIRequest').mockRejectedValue({
      response: { data: { message: 'Event code already exists' } },
    });

    const result = await store.dispatch(
      updateEventAction('e1', { eventCode: 'DUP-1' }) as never,
    );

    expect(result).toBe(false);
    expect(store.getState().common.error).toBe('Event code already exists');
  });
});
