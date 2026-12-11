import axios, { Method } from 'axios';
import { api } from './apiConstants';

interface MakeAPIRequestProps {
  method: Method | string;
  url: string;
  data?: unknown;
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
}

export const makeAPIRequest = ({
  method,
  url,
  data,
  headers,
  params,
}: MakeAPIRequestProps) =>
  new Promise((resolve, reject) => {
    const token = localStorage.getItem('token');
    const authHeaders = token ? { Authorization: `Bearer ${token}`, ...headers } : headers;

    const option = {
      method,
      baseURL: api.BASE_URL,
      url,
      data,
      headers: authHeaders,
      params,
    };

    axios(option)
      .then((response) => {
        if (response.status === 200 || response.status === 201) {
          resolve(response.data);
        } else {
          reject(response);
        }
      })
      .catch((error) => {
        if (error?.response?.status === 401 && !url.includes('auth/login')) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        reject(error);
      });
  });
