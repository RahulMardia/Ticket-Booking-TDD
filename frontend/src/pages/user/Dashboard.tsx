import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Filter, LogOut, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EventCard from '@/components/ui/EventCard';
import EventFilter, { EventFilterState } from '@/components/ui/EventFilter';
import { logoutAction } from '@/redux/actions/authActions';
import { BookingItem } from '@/redux/actions/bookingActions';
import { EventItem, EventSearchParams, getEvents } from '@/redux/actions/eventActions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import './Dashboard.css';

const INITIAL_FILTERS: EventFilterState = {
  search: '',
  category: 'ALL',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { error } = useAppSelector((state) => state.common);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<EventFilterState>(INITIAL_FILTERS);
  const [bookingNotice, setBookingNotice] = useState<string | null>(null);

  const fetchEventsList = useCallback(
    async (activeFilters: EventFilterState) => {
      setIsLoading(true);
      const queryParams: EventSearchParams = {};

      if (activeFilters.search.trim()) queryParams.search = activeFilters.search.trim();
      if (activeFilters.category !== 'ALL') queryParams.category = activeFilters.category;
      if (activeFilters.startDate) {
        queryParams.startDate = new Date(`${activeFilters.startDate}T00:00:00`).toISOString();
      }
      if (activeFilters.endDate) {
        queryParams.endDate = new Date(`${activeFilters.endDate}T23:59:59.999`).toISOString();
      }
      if (activeFilters.minPrice !== '') queryParams.minPrice = activeFilters.minPrice;
      if (activeFilters.maxPrice !== '') queryParams.maxPrice = activeFilters.maxPrice;

      const response = await dispatch(getEvents(queryParams));
      if (Array.isArray(response)) {
        setEvents(response);
      }
      setIsLoading(false);
    },
    [dispatch],
  );

  useEffect(() => {
    fetchEventsList(INITIAL_FILTERS);
  }, [fetchEventsList]);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEventsList(filters);
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    fetchEventsList(INITIAL_FILTERS);
  };

  const handleLogout = () => {
    dispatch(logoutAction());
    navigate('/login');
  };

  const handleBookingSuccess = async (booking: BookingItem) => {
    setBookingNotice(
      `Confirmed ${booking.tickets} ticket(s) for ₹${booking.totalPrice.toLocaleString()}!`,
    );
    await fetchEventsList(filters);
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Upcoming Events</h1>
            <p className="dashboard-subtitle">
              Browse live concerts, conferences, sports, and theatre near you.
            </p>
          </div>
          <div className="dashboard-actions">
            <Link to="/my-bookings" className="dashboard-bookings-link">
              <Ticket className="mr-2 h-4 w-4" />
              My Bookings
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowFilters((prev) => !prev)}
              className={
                showFilters ? 'dashboard-filter-toggle-active' : 'dashboard-filter-toggle'
              }
            >
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleLogout}
              className="dashboard-logout-btn"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>

        {showFilters && (
          <form onSubmit={handleApplyFilters} className="dashboard-filter-panel">
            <EventFilter filters={filters} setFilters={setFilters} />
            <div className="dashboard-filter-actions">
              <Button type="button" variant="outline" onClick={handleClearFilters}>
                Clear
              </Button>
              <Button type="submit">Apply Filters</Button>
            </div>
          </form>
        )}

        {error && (
          <div role="alert" className="dashboard-error-banner">
            {error}
          </div>
        )}

        {bookingNotice && (
          <div className="dashboard-info-banner">
            {bookingNotice}{' '}
            <Link to="/my-bookings" className="font-semibold text-[#83D7EA] underline">
              View My Bookings
            </Link>
          </div>
        )}

        <div className="dashboard-grid">
          {isLoading ? (
            <div className="dashboard-empty">Loading upcoming events...</div>
          ) : events.length > 0 ? (
            events.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                onBookingSuccess={handleBookingSuccess}
              />
            ))
          ) : (
            <div className="dashboard-empty">No upcoming events match your filters.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
