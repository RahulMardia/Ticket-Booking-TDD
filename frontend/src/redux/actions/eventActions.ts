import { api, DELETE, GET, POST, PUT } from '@/lib/apiConstants';
import { makeAPIRequest } from '@/lib/apiService';
import { IS_LOADING, SET_ERROR, SET_EVENTS } from '../actionTypes';
import { AppDispatch } from '../store';

export interface EventItem {
  _id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface EventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface EventSearchParams {
  search?: string;
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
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

export const getEvents = (params?: EventSearchParams) => async (dispatch: AppDispatch) => {
  try {
    dispatch({ type: IS_LOADING, payload: true });
    dispatch({ type: SET_ERROR, payload: null });

    const hasFilters =
      params !== undefined &&
      Object.values(params).some((val) => val !== undefined && val !== '');

    const response = (await makeAPIRequest({
      method: GET,
      url: hasFilters ? api.events_search : api.events,
      params: hasFilters ? ({ ...params } as Record<string, unknown>) : undefined,
    })) as ApiResponse<EventItem[]>;

    if (response.success) {
      dispatch({ type: SET_EVENTS, payload: response.data ?? [] });
      return response.data ?? [];
    }
    return false;
  } catch (error: unknown) {
    dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Failed to fetch events') });
    return false;
  } finally {
    dispatch({ type: IS_LOADING, payload: false });
  }
};

export const addEventAction = (eventData: Partial<EventPayload>) => async (dispatch: AppDispatch) => {
  try {
    dispatch({ type: IS_LOADING, payload: true });
    dispatch({ type: SET_ERROR, payload: null });

    const response = (await makeAPIRequest({
      method: POST,
      url: api.events,
      data: eventData,
    })) as ApiResponse<EventItem>;

    if (response.success && response.data) {
      return response.data;
    }
    return false;
  } catch (error: unknown) {
    dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Failed to create event') });
    return false;
  } finally {
    dispatch({ type: IS_LOADING, payload: false });
  }
};

export const updateEventAction =
  (eventId: string, eventData: Partial<EventPayload>) => async (dispatch: AppDispatch) => {
    try {
      dispatch({ type: IS_LOADING, payload: true });
      dispatch({ type: SET_ERROR, payload: null });

      const response = (await makeAPIRequest({
        method: PUT,
        url: api.event_by_id(eventId),
        data: eventData,
      })) as ApiResponse<EventItem>;

      if (response.success && response.data) {
        return response.data;
      }
      return false;
    } catch (error: unknown) {
      dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Failed to update event') });
      return false;
    } finally {
      dispatch({ type: IS_LOADING, payload: false });
    }
  };

export const deleteEventAction = (eventId: string) => async (dispatch: AppDispatch) => {
  try {
    dispatch({ type: IS_LOADING, payload: true });
    dispatch({ type: SET_ERROR, payload: null });

    const response = (await makeAPIRequest({
      method: DELETE,
      url: api.event_by_id(eventId),
    })) as ApiResponse<EventItem>;

    if (response.success) {
      return response.data ?? true;
    }
    return false;
  } catch (error: unknown) {
    dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Failed to delete event') });
    return false;
  } finally {
    dispatch({ type: IS_LOADING, payload: false });
  }
};

export const addSeatsAction =
  (eventId: string, seats: number) => async (dispatch: AppDispatch) => {
    try {
      dispatch({ type: IS_LOADING, payload: true });
      dispatch({ type: SET_ERROR, payload: null });

      const response = (await makeAPIRequest({
        method: POST,
        url: api.add_seats(eventId),
        data: { seats },
      })) as ApiResponse<EventItem>;

      if (response.success && response.data) {
        return response.data;
      }
      return false;
    } catch (error: unknown) {
      dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Failed to add seats') });
      return false;
    } finally {
      dispatch({ type: IS_LOADING, payload: false });
    }
  };
