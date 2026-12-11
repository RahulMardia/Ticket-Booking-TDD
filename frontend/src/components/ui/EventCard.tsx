import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EventItem } from '@/redux/actions/eventActions';
import './EventCard.css';

interface EventCardProps {
  event: EventItem;
  onBookClick?: (event: EventItem) => void;
}

const formatDateTime = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const EventCard = ({ event, onBookClick }: EventCardProps) => {
  const isSoldOut = event.seatsAvailable <= 0;
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isDisabled = isSoldOut || hasStarted;

  const buttonLabel = hasStarted
    ? 'Event Started'
    : isSoldOut
      ? 'Sold Out'
      : 'Book Tickets';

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
        <Button
          type="button"
          disabled={isDisabled}
          onClick={() => onBookClick?.(event)}
          className="event-card-book-btn"
        >
          <Ticket className="mr-2 h-4 w-4" />
          {buttonLabel}
        </Button>
      </div>
    </div>
  );
};

export default EventCard;
