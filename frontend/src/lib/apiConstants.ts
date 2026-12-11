const SERVICE_URL = '/api/';

export const api = {
  BASE_URL: import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000',

  // Auth
  login: SERVICE_URL + 'auth/login',
  register: SERVICE_URL + 'auth/register',

  // Events
  events: SERVICE_URL + 'events',
  events_search: SERVICE_URL + 'events/search',
  event_by_id: (id: string) => SERVICE_URL + `events/${id}`,

  // Bookings & Seats
  book: (id: string) => SERVICE_URL + `events/${id}/book`,
  add_seats: (id: string) => SERVICE_URL + `events/${id}/add-seats`,
  my_bookings: SERVICE_URL + 'bookings/me',
  cancel_booking: (id: string) => SERVICE_URL + `bookings/${id}/cancel`,
};

export const POST = 'POST';
export const GET = 'GET';
export const PUT = 'PUT';
export const DELETE = 'DELETE';
