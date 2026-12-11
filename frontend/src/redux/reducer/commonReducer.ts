import {
  IS_LOADING,
  SET_BOOKINGS,
  SET_ERROR,
  SET_EVENTS,
  USER_LOGIN,
} from '../actionTypes';

export interface CommonState {
  isLoading: boolean;
  error: string | null;
  userData: Record<string, unknown> | null;
  eventsData: unknown[] | null;
  bookingsData: unknown[] | null;
}

const initialState: CommonState = {
  isLoading: false,
  error: null,
  userData: null,
  eventsData: null,
  bookingsData: null,
};

const commonReducer = (
  state: CommonState = initialState,
  action: { type: string; payload?: unknown },
): CommonState => {
  switch (action.type) {
    case IS_LOADING:
      return { ...state, isLoading: Boolean(action.payload) };
    case SET_ERROR:
      return { ...state, error: (action.payload as string | null) ?? null };
    case USER_LOGIN:
      return {
        ...state,
        userData: (action.payload as Record<string, unknown> | null) ?? null,
      };
    case SET_EVENTS:
      return {
        ...state,
        eventsData: (action.payload as unknown[] | null) ?? null,
      };
    case SET_BOOKINGS:
      return {
        ...state,
        bookingsData: (action.payload as unknown[] | null) ?? null,
      };
    default:
      return state;
  }
};

export default commonReducer;
