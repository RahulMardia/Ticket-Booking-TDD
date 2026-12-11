import { api, GET, POST } from '@/lib/apiConstants';
import { makeAPIRequest } from '@/lib/apiService';
import { IS_LOADING, SET_BOOKINGS, SET_ERROR } from '../actionTypes';
import { AppDispatch } from '../store';
import { EventItem } from './eventActions';

export interface BookingItem {
  _id: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  createdAt?: string;
  status: 'confirmed' | 'cancelled';
  event: EventItem | null;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

const getErrorMessage = (error: unknown, fallback: string): string => {
  const err = error as { response?: { data?: { message?: string } }; message?: string };
  return err?.response?.data?.message || err?.message || fallback;
};

export const bookTicketsAction =
  (eventId: string, tickets: number) => async (dispatch: AppDispatch) => {
    try {
      dispatch({ type: IS_LOADING, payload: true });
      dispatch({ type: SET_ERROR, payload: null });

      const response = (await makeAPIRequest({
        method: POST,
        url: api.book(eventId),
        data: { tickets },
      })) as ApiResponse<BookingItem>;

      if (response.success && response.data) {
        return response.data;
      }
      return false;
    } catch (error: unknown) {
      dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Failed to book tickets') });
      return false;
    } finally {
      dispatch({ type: IS_LOADING, payload: false });
    }
  };

export const getMyBookingsAction = () => async (dispatch: AppDispatch) => {
  try {
    dispatch({ type: IS_LOADING, payload: true });
    dispatch({ type: SET_ERROR, payload: null });

    const response = (await makeAPIRequest({
      method: GET,
      url: api.my_bookings,
    })) as ApiResponse<BookingItem[]>;

    if (response.success) {
      dispatch({ type: SET_BOOKINGS, payload: response.data ?? [] });
      return response.data ?? [];
    }
    return false;
  } catch (error: unknown) {
    dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Failed to load bookings') });
    return false;
  } finally {
    dispatch({ type: IS_LOADING, payload: false });
  }
};

export const cancelBookingAction = (bookingId: string) => async (dispatch: AppDispatch) => {
  try {
    dispatch({ type: IS_LOADING, payload: true });
    dispatch({ type: SET_ERROR, payload: null });

    const response = (await makeAPIRequest({
      method: POST,
      url: api.cancel_booking(bookingId),
    })) as ApiResponse<BookingItem>;

    if (response.success && response.data) {
      return response.data;
    }
    return false;
  } catch (error: unknown) {
    dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Failed to cancel booking') });
    return false;
  } finally {
    dispatch({ type: IS_LOADING, payload: false });
  }
};
