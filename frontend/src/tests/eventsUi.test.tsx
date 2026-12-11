// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import store from '../redux/store';
import EventCard from '../components/ui/EventCard';
import ThemedDatePicker from '../components/ui/ThemedDatePicker';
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

    render(
      <Provider store={store}>
        <EventCard event={upcomingEvent} />
      </Provider>,
    );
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

    render(
      <Provider store={store}>
        <EventCard event={soldOutEvent} />
      </Provider>,
    );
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

    render(
      <Provider store={store}>
        <EventCard event={pastEvent} />
      </Provider>,
    );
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

  it('opens themed date picker popover and selects a date', () => {
    const onChange = vi.fn();
    render(
      <ThemedDatePicker id="test-date" mode="date" value="2027-02-15" onChange={onChange} />,
    );

    const trigger = screen.getByRole('button', { name: /15-02-2027/i });
    fireEvent.click(trigger);

    const day20 = screen.getByRole('button', { name: '20' });
    fireEvent.click(day20);

    expect(onChange).toHaveBeenCalledWith('2027-02-20');
  });

  it('does not call search API on filter change until Apply Filters is clicked', async () => {
    const spy = vi.spyOn(apiService, 'makeAPIRequest').mockResolvedValue({
      success: true,
      data: [],
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </Provider>,
    );

    await screen.findByText(/No upcoming events match your filters/i);
    expect(spy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Filters/i }));
    fireEvent.change(screen.getByLabelText(/Search Name \/ Venue/i), {
      target: { value: 'Coldplay' },
    });
    fireEvent.change(screen.getByLabelText(/Category/i), {
      target: { value: 'concert' },
    });

    expect(spy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Apply Filters/i }));

    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy).toHaveBeenLastCalledWith(
      expect.objectContaining({
        url: '/api/events/search',
        params: { search: 'Coldplay', category: 'concert' },
      }),
    );
  });
});
