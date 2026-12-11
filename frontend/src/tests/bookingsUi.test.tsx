// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../redux/store';
import EventCard from '../components/ui/EventCard';
import Dashboard from '../pages/user/Dashboard';
import MyBookings from '../pages/user/MyBookings';
import * as apiService from '../lib/apiService';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('Bookings UI Flow & My Bookings Page', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('lets user choose ticket quantity and confirm booking on EventCard', async () => {
    const spy = vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      data: { _id: 'b1', tickets: 2, totalPrice: 2400, status: 'confirmed' },
    });
    const onSuccess = vi.fn();

    const event = {
      _id: 'evt-1',
      eventCode: 'CON-101',
      name: 'Jazz Night',
      venue: 'Blue Note Hall',
      category: 'concert',
      dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      ticketPrice: 1200,
      seatsAvailable: 10,
    };

    render(
      <Provider store={store}>
        <EventCard event={event} onBookingSuccess={onSuccess} />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Book Tickets/i }));

    const plusBtn = screen.getByRole('button', { name: /Increase tickets/i });
    fireEvent.click(plusBtn);

    expect(screen.getByText('2')).toBeInTheDocument();

    const confirmBtn = screen.getByRole('button', { name: /Confirm/i });
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'POST',
          url: '/api/events/evt-1/book',
          data: { tickets: 2 },
        }),
      );
      expect(onSuccess).toHaveBeenCalledTimes(1);
    });
  });

  it('renders Dashboard with My Bookings link', async () => {
    vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({ success: true, data: [] });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </Provider>,
    );

    await screen.findByRole('heading', { name: /Upcoming Events/i });
    expect(screen.getByRole('link', { name: /My Bookings/i })).toHaveAttribute(
      'href',
      '/my-bookings',
    );
  });

  it('renders MyBookings and enables Cancel only for cancellable upcoming confirmed bookings', async () => {
    const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

    const spy = vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      data: [
        {
          _id: 'b-upcoming',
          tickets: 2,
          totalPrice: 2000,
          bookedAt: new Date().toISOString(),
          status: 'confirmed',
          event: {
            _id: 'e1',
            eventCode: 'EVT-1',
            name: 'Future Concert',
            venue: 'Main Arena',
            category: 'concert',
            dateTime: futureDate,
            ticketPrice: 1000,
            seatsAvailable: 20,
          },
        },
        {
          _id: 'b-cancelled',
          tickets: 1,
          totalPrice: 500,
          bookedAt: new Date().toISOString(),
          status: 'cancelled',
          event: {
            _id: 'e2',
            eventCode: 'EVT-2',
            name: 'Already Cancelled Show',
            venue: 'Club Hall',
            category: 'theatre',
            dateTime: futureDate,
            ticketPrice: 500,
            seatsAvailable: 10,
          },
        },
        {
          _id: 'b-past',
          tickets: 3,
          totalPrice: 1500,
          bookedAt: pastDate,
          status: 'confirmed',
          event: {
            _id: 'e3',
            eventCode: 'EVT-3',
            name: 'Past Conference',
            venue: 'Old Expo',
            category: 'conference',
            dateTime: pastDate,
            ticketPrice: 500,
            seatsAvailable: 5,
          },
        },
      ],
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <MyBookings />
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByText('Future Concert')).toBeInTheDocument();
    expect(screen.getByText('Already Cancelled Show')).toBeInTheDocument();
    expect(screen.getByText('Past Conference')).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole('button', { name: /Cancel Booking/i });
    expect(cancelButtons).toHaveLength(1);

    fireEvent.click(cancelButtons[0]);

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'POST',
          url: '/api/bookings/b-upcoming/cancel',
        }),
      );
    });
  });
});
