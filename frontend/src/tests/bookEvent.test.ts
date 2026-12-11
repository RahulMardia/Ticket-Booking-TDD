// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { bookTicketsAction } from '../redux/actions/bookingActions';
import commonReducer from '../redux/reducer/commonReducer';
import * as apiService from '../lib/apiService';
import { api } from '../lib/apiConstants';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('bookTicketsAction Redux Action', () => {
  let store: ReturnType<typeof configureStore<{ common: ReturnType<typeof commonReducer> }>>;

  beforeEach(() => {
    store = configureStore({ reducer: { common: commonReducer } });
    vi.clearAllMocks();
  });

  it('books tickets via POST /api/events/:id/book with { tickets }', async () => {
    const mockBooking = {
      _id: 'b1',
      tickets: 3,
      totalPrice: 3600,
      status: 'confirmed',
    };

    const spy = vi
      .spyOn(apiService, 'makeAPIRequest')
      .mockResolvedValue({ success: true, data: mockBooking });

    const result = await store.dispatch(bookTicketsAction('evt1', 3) as never);

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        url: api.book('evt1'),
        data: { tickets: 3 },
      }),
    );
    expect(result).toEqual(mockBooking);
    expect(store.getState().common.error).toBeNull();
  });

  it('sets error state and returns false when booking fails', async () => {
    vi.spyOn(apiService, 'makeAPIRequest').mockRejectedValue({
      response: { data: { message: 'Not enough seats available' } },
    });

    const result = await store.dispatch(bookTicketsAction('evt1', 50) as never);

    expect(result).toBe(false);
    expect(store.getState().common.error).toBe('Not enough seats available');
  });
});
