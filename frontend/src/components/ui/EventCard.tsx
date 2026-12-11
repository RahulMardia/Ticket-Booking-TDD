import { useState } from 'react';
import { Calendar, Loader2, MapPin, Minus, Plus, Ticket, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BookingItem, bookTicketsAction } from '@/redux/actions/bookingActions';
import { EventItem } from '@/redux/actions/eventActions';
import { useAppDispatch } from '@/redux/store';
import './EventCard.css';

interface EventCardProps {
  event: EventItem;
  onBookingSuccess?: (booking: BookingItem) => void;
}

const formatDateTime = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const EventCard = ({ event, onBookingSuccess }: EventCardProps) => {
  const dispatch = useAppDispatch();
  const [isSelecting, setIsSelecting] = useState(false);
  const [tickets, setTickets] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  const isSoldOut = event.seatsAvailable <= 0;
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isDisabled = isSoldOut || hasStarted;

  const buttonLabel = hasStarted
    ? 'Event Started'
    : isSoldOut
      ? 'Sold Out'
      : 'Book Tickets';

  const decreaseTickets = () => {
    if (tickets > 1) setTickets((prev) => prev - 1);
  };

  const increaseTickets = () => {
    if (tickets < event.seatsAvailable) setTickets((prev) => prev + 1);
  };

  const handleConfirmBooking = async () => {
    setIsProcessing(true);
    const booking = await dispatch(bookTicketsAction(event._id, tickets));
    setIsProcessing(false);

    if (booking) {
      setIsSelecting(false);
      setTickets(1);
      onBookingSuccess?.(booking);
    }
  };

  return (
    <div className="event-card">
      <div>
        <div className="event-card-top">
          <div>
            <span className="event-card-code">{event.eventCode}</span>
            <p className="event-card-category">{event.category}</p>
            <h3 className="event-card-title">{event.name}</h3>
          </div>
          <div className="event-card-price-wrap">
            <div className="event-card-price">₹{event.ticketPrice.toLocaleString()}</div>
            <div className={isSoldOut ? 'event-card-seats-out' : 'event-card-seats-ok'}>
              {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} Seats Left`}
            </div>
          </div>
        </div>

        <div className="event-card-meta">
          <div className="event-card-meta-row">
            <MapPin className="event-card-meta-icon" />
            <span>{event.venue}</span>
          </div>
          <div className="event-card-meta-row">
            <Calendar className="event-card-meta-icon" />
            <span>{formatDateTime(event.dateTime)}</span>
          </div>
        </div>
      </div>

      <div className="event-card-footer">
        {isSelecting ? (
          <div className="event-card-qty-wrap">
            <div className="event-card-qty-bar">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Decrease tickets"
                onClick={decreaseTickets}
                disabled={tickets <= 1 || isProcessing}
                className="event-card-qty-btn"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="event-card-qty-count">{tickets}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Increase tickets"
                onClick={increaseTickets}
                disabled={tickets >= event.seatsAvailable || isProcessing}
                className="event-card-qty-btn"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="event-card-confirm-row">
              <Button
                type="button"
                variant="outline"
                aria-label="Cancel selection"
                onClick={() => {
                  setIsSelecting(false);
                  setTickets(1);
                }}
                disabled={isProcessing}
                className="event-card-cancel-btn"
              >
                <X className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                onClick={handleConfirmBooking}
                disabled={isProcessing}
                className="event-card-confirm-btn"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Booking...
                  </>
                ) : (
                  `Confirm: ₹${(event.ticketPrice * tickets).toLocaleString()}`
                )}
              </Button>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            disabled={isDisabled}
            onClick={() => setIsSelecting(true)}
            className="event-card-book-btn"
          >
            <Ticket className="mr-2 h-4 w-4" />
            {buttonLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

export default EventCard;
