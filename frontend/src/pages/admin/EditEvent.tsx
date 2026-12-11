import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import CategorySelect from '@/components/ui/CategorySelect';
import ThemedDatePicker from '@/components/ui/ThemedDatePicker';
import { SET_ERROR } from '@/redux/actionTypes';
import { EventItem, updateEventAction } from '@/redux/actions/eventActions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import './EventForm.css';

const toLocalInputValue = (isoString: string): string => {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const offsetMs = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
};

const EditEvent = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const { error } = useAppSelector((state) => state.common);
  const location = useLocation();
  const eventData = (location.state as { event?: EventItem } | null)?.event;

  const [isProcessing, setIsProcessing] = useState(false);
  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('concert');
  const [dateTime, setDateTime] = useState('');
  const [ticketPrice, setTicketPrice] = useState<number | ''>('');
  const [seatsAvailable, setSeatsAvailable] = useState<number | ''>('');

  useEffect(() => {
    if (eventData) {
      setEventCode(eventData.eventCode);
      setName(eventData.name);
      setVenue(eventData.venue);
      setCategory(eventData.category);
      setDateTime(toLocalInputValue(eventData.dateTime));
      setTicketPrice(eventData.ticketPrice);
      setSeatsAvailable(eventData.seatsAvailable);
    } else {
      navigate('/admin');
    }
  }, [eventData, navigate]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateTime) {
      dispatch({ type: SET_ERROR, payload: 'Please select a Date & Time for the event.' });
      return;
    }
    if (!id || ticketPrice === '' || seatsAvailable === '') return;

    setIsProcessing(true);
    const updated = await dispatch(
      updateEventAction(id, {
        eventCode,
        name,
        venue,
        category,
        dateTime: new Date(dateTime).toISOString(),
        ticketPrice: Number(ticketPrice),
        seatsAvailable: Number(seatsAvailable),
      }),
    );
    setIsProcessing(false);

    if (updated) {
      navigate('/admin');
    }
  };

  return (
    <div className="event-form-page">
      <div className="event-form-card">
        <div className="event-form-accent" />

        <div className="event-form-header">
          <Button type="button" variant="ghost" onClick={() => navigate('/admin')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="event-form-title">Update Event</h1>
            <p className="event-form-subtitle">ID: {id}</p>
          </div>
        </div>

        {error && (
          <div role="alert" className="event-form-error">
            {error}
          </div>
        )}

        <form onSubmit={handleUpdate} className="event-form-grid">
          <div className="event-form-field">
            <Label htmlFor="edit-code" className="event-form-label">
              Event Code
            </Label>
            <Input
              id="edit-code"
              required
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
              className="event-form-input"
            />
          </div>

          <div className="event-form-field">
            <Label htmlFor="edit-name" className="event-form-label">
              Event Name
            </Label>
            <Input
              id="edit-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="event-form-input"
            />
          </div>

          <div className="event-form-field">
            <Label htmlFor="edit-venue" className="event-form-label">
              Venue
            </Label>
            <Input
              id="edit-venue"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="event-form-input"
            />
          </div>

          <CategorySelect id="edit-category" value={category} onChange={setCategory} />

          <div className="event-form-field">
            <Label htmlFor="edit-datetime" className="event-form-label">
              Date &amp; Time
            </Label>
            <ThemedDatePicker
              id="edit-datetime"
              mode="datetime"
              value={dateTime}
              onChange={setDateTime}
            />
          </div>

          <div className="event-form-field">
            <Label htmlFor="edit-price" className="event-form-label">
              Ticket Price (₹)
            </Label>
            <Input
              id="edit-price"
              type="number"
              min={0}
              required
              value={ticketPrice}
              onChange={(e) =>
                setTicketPrice(e.target.value === '' ? '' : Number(e.target.value))
              }
              className="event-form-input"
            />
          </div>

          <div className="event-form-field">
            <Label htmlFor="edit-seats" className="event-form-label">
              Seats Available
            </Label>
            <Input
              id="edit-seats"
              type="number"
              min={0}
              step={1}
              required
              value={seatsAvailable}
              onChange={(e) =>
                setSeatsAvailable(e.target.value === '' ? '' : Number(e.target.value))
              }
              className="event-form-input"
            />
          </div>

          <div className="event-form-actions">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/admin')}
              disabled={isProcessing}
              className="w-1/3"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isProcessing} className="w-2/3">
              {isProcessing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {isProcessing ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEvent;
