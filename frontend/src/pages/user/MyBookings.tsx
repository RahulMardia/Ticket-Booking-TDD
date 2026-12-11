import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Loader2, LogOut, MapPin, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { logoutAction } from '@/redux/actions/authActions';
import {
  BookingItem,
  cancelBookingAction,
  getMyBookingsAction,
} from '@/redux/actions/bookingActions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import './MyBookings.css';

const formatDateTime = (iso?: string): string => {
  if (!iso) return 'N/A';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const MyBookings = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { error } = useAppSelector((state) => state.common);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    const data = await dispatch(getMyBookingsAction());
    if (Array.isArray(data)) {
      setBookings(data);
    }
    setIsLoading(false);
  }, [dispatch]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    setSuccessMessage(null);
    const result = await dispatch(cancelBookingAction(bookingId));
    setCancellingId(null);

    if (result) {
      setSuccessMessage('Booking cancelled and tickets returned to available seats.');
      await fetchBookings();
    }
  };

  const handleLogout = () => {
    dispatch(logoutAction());
    navigate('/login');
  };

  return (
    <div className="bookings-page">
      <div className="bookings-container">
        <header className="bookings-header">
          <div>
            <h1 className="bookings-title">My Bookings</h1>
            <p className="bookings-subtitle">
              View your ticket reservations and cancel before an event starts.
            </p>
          </div>
          <div className="bookings-actions">
            <Link to="/dashboard" className="bookings-nav-link">
              <ArrowLeft className="mr-2 h-4 w-4 text-[#83D7EA]" />
              Upcoming Events
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={handleLogout}
              className="bookings-logout-btn"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>

        {error && (
          <div role="alert" className="bookings-error-banner">
            {error}
          </div>
        )}

        {successMessage && <div className="bookings-success-banner">{successMessage}</div>}

        <div className="bookings-grid">
          {isLoading ? (
            <div className="bookings-empty">Loading your bookings...</div>
          ) : bookings.length > 0 ? (
            bookings.map((booking) => {
              const event = booking.event;
              const isConfirmed = booking.status === 'confirmed';
              const isFutureEvent =
                event !== null && new Date(event.dateTime).getTime() > Date.now();
              const canCancel = isConfirmed && isFutureEvent;
              const isCancelling = cancellingId === booking._id;

              return (
                <div key={booking._id} className="booking-card">
                  <div>
                    <div className="booking-card-top">
                      <span className="booking-card-code">
                        {event?.eventCode || 'EVENT'}
                      </span>
                      <span
                        className={
                          isConfirmed
                            ? 'booking-card-status-confirmed'
                            : 'booking-card-status-cancelled'
                        }
                      >
                        {booking.status}
                      </span>
                    </div>

                    <h3 className="booking-card-title">
                      {event?.name || 'Event No Longer Available'}
                    </h3>
                    {event?.category && (
                      <p className="booking-card-category">{event.category}</p>
                    )}

                    <div className="booking-card-details">
                      {event && (
                        <>
                          <div className="booking-card-meta-row">
                            <MapPin className="booking-card-meta-icon" />
                            <span>{event.venue}</span>
                          </div>
                          <div className="booking-card-meta-row">
                            <Calendar className="booking-card-meta-icon" />
                            <span>{formatDateTime(event.dateTime)}</span>
                          </div>
                        </>
                      )}

                      <div className="booking-card-row">
                        <span className="booking-card-label">Tickets</span>
                        <span className="font-semibold">{booking.tickets}</span>
                      </div>
                      <div className="booking-card-row">
                        <span className="booking-card-label">Total Price</span>
                        <span className="font-bold text-[#83D7EA]">
                          ₹{booking.totalPrice.toLocaleString()}
                        </span>
                      </div>
                      <div className="booking-card-row">
                        <span className="booking-card-label">Booked On</span>
                        <span>{formatDateTime(booking.bookedAt || booking.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="booking-card-footer">
                    {canCancel ? (
                      <Button
                        type="button"
                        onClick={() => handleCancel(booking._id)}
                        disabled={isCancelling}
                        className="booking-card-cancel-btn"
                      >
                        {isCancelling ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Cancelling...
                          </>
                        ) : (
                          <>
                            <XCircle className="mr-2 h-4 w-4" />
                            Cancel Booking
                          </>
                        )}
                      </Button>
                    ) : (
                      <p className="booking-card-note">
                        {booking.status === 'cancelled'
                          ? 'This booking has been cancelled.'
                          : 'Cancellation is closed for this event.'}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bookings-empty">
              You have no bookings yet. Browse upcoming events to book tickets!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyBookings;
