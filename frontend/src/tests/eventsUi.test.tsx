// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../redux/store';
import EventCard from '../components/ui/EventCard';
import Dashboard from '../pages/user/Dashboard';
import AdminDashboard from '../pages/admin/AdminDashboard';
import * as apiService from '../lib/apiService';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('Events UI Components & Dashboards', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('enables Book button for upcoming event with available seats', () => {
    const upcomingEvent = {
      _id: 'e1',
      eventCode: 'CON-101',
      name: 'Jazz Night',
      venue: 'Blue Note Hall',
      category: 'concert',
      dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      ticketPrice: 1200,
      seatsAvailable: 25,
    };

    render(<EventCard event={upcomingEvent} />);
    expect(screen.getByText('Jazz Night')).toBeInTheDocument();
    expect(screen.getByText('CON-101')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Book Tickets/i })).toBeEnabled();
  });

  it('disables Book button when event is sold out', () => {
    const soldOutEvent = {
      _id: 'e2',
      eventCode: 'CON-102',
      name: 'Sold Out Show',
      venue: 'Arena',
      category: 'concert',
      dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      ticketPrice: 2000,
      seatsAvailable: 0,
    };

    render(<EventCard event={soldOutEvent} />);
    expect(screen.getByRole('button', { name: /Sold Out/i })).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    const pastEvent = {
      _id: 'e3',
      eventCode: 'CON-103',
      name: 'Started Event',
      venue: 'Arena',
      category: 'sports',
      dateTime: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      ticketPrice: 500,
      seatsAvailable: 15,
    };

    render(<EventCard event={pastEvent} />);
    expect(screen.getByRole('button', { name: /Event Started/i })).toBeDisabled();
  });

  it('renders User Dashboard and lists upcoming events', async () => {
    vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      data: [
        {
          _id: 'e1',
          eventCode: 'EVT-900',
          name: 'Tech Summit 2027',
          venue: 'Expo Center',
          category: 'conference',
          dateTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
          ticketPrice: 999,
          seatsAvailable: 40,
        },
      ],
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByText('Tech Summit 2027')).toBeInTheDocument();
    expect(screen.getByText(/Upcoming Events/i)).toBeInTheDocument();
  });

  it('renders Admin Dashboard with Add New Event button', async () => {
    vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      data: [],
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <AdminDashboard />
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByText(/Event Command Center/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add New Event/i })).toBeInTheDocument();
  });
});
