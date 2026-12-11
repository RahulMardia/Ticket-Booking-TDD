// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { addEventAction } from '../redux/actions/eventActions';
import commonReducer from '../redux/reducer/commonReducer';
import * as apiService from '../lib/apiService';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('addEventAction Redux Action', () => {
  let store: ReturnType<typeof configureStore<{ common: ReturnType<typeof commonReducer> }>>;

  beforeEach(() => {
    store = configureStore({ reducer: { common: commonReducer } });
    vi.clearAllMocks();
  });

  it('creates a new event successfully', async () => {
    const payload = {
      eventCode: 'EVT-101',
      name: 'Indie Fest',
      venue: 'Open Grounds',
      category: 'concert',
      dateTime: '2027-01-15T18:00:00.000Z',
      ticketPrice: 1200,
      seatsAvailable: 100,
    };

    vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      data: { _id: '1', ...payload },
    });

    const result = await store.dispatch(addEventAction(payload) as never);

    expect(result).toMatchObject({ _id: '1', eventCode: 'EVT-101' });
    expect(store.getState().common.error).toBeNull();
  });

  it('sets error state on duplicate eventCode failure', async () => {
    vi.spyOn(apiService, 'makeAPIRequest').mockRejectedValue({
      response: { data: { message: 'Event code already exists' } },
    });

    const result = await store.dispatch(addEventAction({ eventCode: 'EVT-101' }) as never);

    expect(result).toBe(false);
    expect(store.getState().common.error).toBe('Event code already exists');
  });
});
