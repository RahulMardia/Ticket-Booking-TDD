// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { addSeatsAction } from '../redux/actions/eventActions';
import commonReducer from '../redux/reducer/commonReducer';
import * as apiService from '../lib/apiService';
import { api } from '../lib/apiConstants';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('addSeatsAction Redux Action', () => {
  let store: ReturnType<typeof configureStore<{ common: ReturnType<typeof commonReducer> }>>;

  beforeEach(() => {
    store = configureStore({ reducer: { common: commonReducer } });
    vi.clearAllMocks();
  });

  it('adds seats to an event via POST /api/events/:id/add-seats', async () => {
    const spy = vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      data: { _id: 'e1', seatsAvailable: 75 },
    });

    const result = await store.dispatch(addSeatsAction('e1', 50) as never);

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        url: api.add_seats('e1'),
        data: { seats: 50 },
      }),
    );
    expect(result).toEqual({ _id: 'e1', seatsAvailable: 75 });
  });
});
