import { api, POST } from '@/lib/apiConstants';
import { makeAPIRequest } from '@/lib/apiService';
import { IS_LOADING, SET_ERROR, USER_LOGIN, USER_LOGOUT } from '../actionTypes';
import { AppDispatch } from '../store';

interface AuthApiResponse {
  success: boolean;
  token?: string;
  data?: {
    _id?: string;
    name?: string;
    email?: string;
    role?: string;
  };
  message?: string;
}

const getErrorMessage = (error: unknown, fallback: string): string => {
  const err = error as { response?: { data?: { message?: string } }; message?: string };
  return err?.response?.data?.message || err?.message || fallback;
};

export const loginAction =
  (email: string, password: string) => async (dispatch: AppDispatch) => {
    try {
      dispatch({ type: IS_LOADING, payload: true });
      dispatch({ type: SET_ERROR, payload: null });

      const response = (await makeAPIRequest({
        method: POST,
        url: api.login,
        data: { email, password },
      })) as AuthApiResponse;

      if (response.success && response.token && response.data) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.data));
        dispatch({ type: USER_LOGIN, payload: response.data });
        return true;
      }

      dispatch({ type: SET_ERROR, payload: response.message || 'Login failed' });
      return false;
    } catch (error: unknown) {
      dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Login failed') });
      return false;
    } finally {
      dispatch({ type: IS_LOADING, payload: false });
    }
  };

export const adminLoginAction =
  (email: string, password: string) => async (dispatch: AppDispatch) => {
    try {
      dispatch({ type: IS_LOADING, payload: true });
      dispatch({ type: SET_ERROR, payload: null });

      const response = (await makeAPIRequest({
        method: POST,
        url: api.login,
        data: { email, password },
      })) as AuthApiResponse;

      if (response.success && response.token && response.data) {
        if (response.data.role !== 'admin') {
          throw new Error('Access Denied: You do not have administrator privileges.');
        }

        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.data));
        dispatch({ type: USER_LOGIN, payload: response.data });
        return true;
      }

      dispatch({ type: SET_ERROR, payload: response.message || 'Admin Login failed' });
      return false;
    } catch (error: unknown) {
      dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Admin Login failed') });
      return false;
    } finally {
      dispatch({ type: IS_LOADING, payload: false });
    }
  };

export const registerAction =
  (name: string, email: string, password: string) => async (dispatch: AppDispatch) => {
    try {
      dispatch({ type: IS_LOADING, payload: true });
      dispatch({ type: SET_ERROR, payload: null });

      const response = (await makeAPIRequest({
        method: POST,
        url: api.register,
        data: { name, email, password },
      })) as AuthApiResponse;

      if (response.success && response.token && response.data) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.data));
        dispatch({ type: USER_LOGIN, payload: response.data });
        return true;
      }

      dispatch({ type: SET_ERROR, payload: response.message || 'Registration failed' });
      return false;
    } catch (error: unknown) {
      dispatch({ type: SET_ERROR, payload: getErrorMessage(error, 'Registration failed') });
      return false;
    } finally {
      dispatch({ type: IS_LOADING, payload: false });
    }
  };

export const logoutAction = () => (dispatch: AppDispatch) => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  dispatch({ type: USER_LOGOUT });
};
