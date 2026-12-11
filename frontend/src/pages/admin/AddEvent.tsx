import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import CategorySelect from '@/components/ui/CategorySelect';
import ThemedDatePicker from '@/components/ui/ThemedDatePicker';
import { SET_ERROR } from '@/redux/actionTypes';
import { addEventAction } from '@/redux/actions/eventActions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import './EventForm.css';

const AddEvent = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { error } = useAppSelector((state) => state.common);

  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('concert');
  const [dateTime, setDateTime] = useState('');
  const [ticketPrice, setTicketPrice] = useState<number | ''>('');
  const [seatsAvailable, setSeatsAvailable] = useState<number | ''>('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateTime) {
      dispatch({ type: SET_ERROR, payload: 'Please select a Date & Time for the event.' });
      return;
    }
    if (ticketPrice === '' || seatsAvailable === '') return;
    setIsProcessing(true);

    const created = await dispatch(
      addEventAction({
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
    if (created) {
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
            <h1 className="event-form-title">Add New Event</h1>
            <p className="event-form-subtitle">Publish a new upcoming event</p>
          </div>
        </div>

        {error && (
          <div role="alert" className="event-form-error">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="event-form-grid">
          <div className="event-form-field">
            <Label htmlFor="new-code" className="event-form-label">
              Event Code
            </Label>
            <Input
              id="new-code"
              required
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
              placeholder="e.g. EVT-101"
              className="event-form-input"
            />
          </div>

          <div className="event-form-field">
            <Label htmlFor="new-name" className="event-form-label">
              Event Name
            </Label>
            <Input
              id="new-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sunburn Arena"
              className="event-form-input"
            />
          </div>

          <div className="event-form-field">
            <Label htmlFor="new-venue" className="event-form-label">
              Venue
            </Label>
            <Input
              id="new-venue"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Mahalaxmi Lawns"
              className="event-form-input"
            />
          </div>

          <CategorySelect id="new-category" value={category} onChange={setCategory} />

          <div className="event-form-field">
            <Label htmlFor="new-datetime" className="event-form-label">
              Date &amp; Time
            </Label>
            <ThemedDatePicker
              id="new-datetime"
              mode="datetime"
              value={dateTime}
              onChange={setDateTime}
            />
          </div>

          <div className="event-form-field">
            <Label htmlFor="new-price" className="event-form-label">
              Ticket Price (₹)
            </Label>
            <Input
              id="new-price"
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
            <Label htmlFor="new-seats" className="event-form-label">
              Seats Available
            </Label>
            <Input
              id="new-seats"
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
              {isProcessing ? 'Creating...' : 'Create Event'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEvent;
