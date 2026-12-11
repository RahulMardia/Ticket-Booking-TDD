// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { cancelBookingAction, getMyBookingsAction } from '../redux/actions/bookingActions';
import commonReducer from '../redux/reducer/commonReducer';
import * as apiService from '../lib/apiService';
import { api } from '../lib/apiConstants';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('My Bookings & Cancel Redux Actions', () => {
  let store: ReturnType<typeof configureStore<{ common: ReturnType<typeof commonReducer> }>>;

  beforeEach(() => {
    store = configureStore({ reducer: { common: commonReducer } });
    vi.clearAllMocks();
  });

  it('fetches logged-in user bookings via GET /api/bookings/me', async () => {
    const mockBookings = [
      { _id: 'b1', tickets: 2, totalPrice: 2000, status: 'confirmed' },
    ];
    const spy = vi
      .spyOn(apiService, 'makeAPIRequest')
      .mockResolvedValue({ success: true, data: mockBookings });

    const result = await store.dispatch(getMyBookingsAction() as never);

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        url: api.my_bookings,
      }),
    );
    expect(result).toEqual(mockBookings);
    expect(store.getState().common.bookingsData).toEqual(mockBookings);
  });

  it('cancels a booking via POST /api/bookings/:id/cancel', async () => {
    const cancelled = { _id: 'b1', tickets: 2, totalPrice: 2000, status: 'cancelled' };
    const spy = vi
      .spyOn(apiService, 'makeAPIRequest')
      .mockResolvedValue({ success: true, data: cancelled });

    const result = await store.dispatch(cancelBookingAction('b1') as never);

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        url: api.cancel_booking('b1'),
      }),
    );
    expect(result).toEqual(cancelled);
  });

  it('sets error state when cancellation fails', async () => {
    vi.spyOn(apiService, 'makeAPIRequest').mockRejectedValue({
      response: { data: { message: 'Booking is already cancelled' } },
    });

    const result = await store.dispatch(cancelBookingAction('b1') as never);

    expect(result).toBe(false);
    expect(store.getState().common.error).toBe('Booking is already cancelled');
  });
});
