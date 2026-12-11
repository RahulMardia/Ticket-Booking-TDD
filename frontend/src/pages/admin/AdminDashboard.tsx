import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Plus, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AdminEventCard from '@/components/ui/AdminEventCard';
import CategorySelect from '@/components/ui/CategorySelect';
import ThemedDatePicker from '@/components/ui/ThemedDatePicker';
import { SET_ERROR } from '@/redux/actionTypes';
import { logoutAction } from '@/redux/actions/authActions';
import {
  addEventAction,
  addSeatsAction,
  deleteEventAction,
  EventItem,
  getEvents,
} from '@/redux/actions/eventActions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { error } = useAppSelector((state) => state.common);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('concert');
  const [dateTime, setDateTime] = useState('');
  const [ticketPrice, setTicketPrice] = useState<number | ''>('');
  const [seatsAvailable, setSeatsAvailable] = useState<number | ''>('');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    const response = await dispatch(getEvents());
    if (Array.isArray(response)) {
      setEvents(response);
    }
    setIsLoading(false);
  }, [dispatch]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleLogout = () => {
    dispatch(logoutAction());
    navigate('/admin/login');
  };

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
      setShowAddForm(false);
      setEventCode('');
      setName('');
      setVenue('');
      setCategory('concert');
      setDateTime('');
      setTicketPrice('');
      setSeatsAvailable('');
      fetchEvents();
    }
  };

  const handleDelete = async (id: string) => {
    await dispatch(deleteEventAction(id));
    await fetchEvents();
  };

  const handleAddSeats = async (id: string, seats: number) => {
    await dispatch(addSeatsAction(id, seats));
    await fetchEvents();
  };

  const handleEdit = (event: EventItem) => {
    navigate(`/admin/events/edit/${event._id}`, { state: { event } });
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        <header className="admin-header">
          <div>
            <h1 className="admin-title">Event Command Center</h1>
            <p className="admin-subtitle">
              Create, update, delete events, and manage seat availability.
            </p>
          </div>
          <div className="admin-actions">
            <Button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className={showAddForm ? 'admin-add-toggle-close' : ''}
            >
              {showAddForm ? (
                <>
                  <X className="mr-2 h-4 w-4" />
                  Close
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add New Event
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleLogout}
              className="admin-logout-btn"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>

        {error && (
          <div role="alert" className="admin-error-banner">
            {error}
          </div>
        )}

        {showAddForm && (
          <div className="admin-form-card">
            <h2 className="admin-form-title">Create New Event</h2>
            <form onSubmit={handleCreate} className="admin-form-grid">
              <div className="admin-field">
                <Label htmlFor="add-code" className="admin-field-label">
                  Event Code
                </Label>
                <Input
                  id="add-code"
                  required
                  value={eventCode}
                  onChange={(e) => setEventCode(e.target.value)}
                  placeholder="e.g. EVT-101"
                  className="admin-field-input"
                />
              </div>

              <div className="admin-field">
                <Label htmlFor="add-name" className="admin-field-label">
                  Event Name
                </Label>
                <Input
                  id="add-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Coldplay Live"
                  className="admin-field-input"
                />
              </div>

              <div className="admin-field">
                <Label htmlFor="add-venue" className="admin-field-label">
                  Venue
                </Label>
                <Input
                  id="add-venue"
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="e.g. National Stadium"
                  className="admin-field-input"
                />
              </div>

              <CategorySelect id="add-category" value={category} onChange={setCategory} />

              <div className="admin-field">
                <Label htmlFor="add-datetime" className="admin-field-label">
                  Date &amp; Time
                </Label>
                <ThemedDatePicker
                  id="add-datetime"
                  mode="datetime"
                  value={dateTime}
                  onChange={setDateTime}
                />
              </div>

              <div className="admin-field">
                <Label htmlFor="add-price" className="admin-field-label">
                  Ticket Price (₹)
                </Label>
                <Input
                  id="add-price"
                  type="number"
                  min={0}
                  required
                  value={ticketPrice}
                  onChange={(e) =>
                    setTicketPrice(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  placeholder="e.g. 1500"
                  className="admin-field-input"
                />
              </div>

              <div className="admin-field">
                <Label htmlFor="add-seats" className="admin-field-label">
                  Seats Available
                </Label>
                <Input
                  id="add-seats"
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={seatsAvailable}
                  onChange={(e) =>
                    setSeatsAvailable(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  placeholder="e.g. 200"
                  className="admin-field-input"
                />
              </div>

              <div className="admin-form-submit-row">
                <Button type="submit" disabled={isProcessing} className="admin-form-submit-btn">
                  <Save className="mr-2 h-4 w-4" />
                  {isProcessing ? 'Creating...' : 'Create Event'}
                </Button>
              </div>
            </form>
          </div>
        )}

        <div className="admin-grid">
          {isLoading ? (
            <div className="admin-empty">Loading events...</div>
          ) : events.length > 0 ? (
            events.map((event) => (
              <AdminEventCard
                key={event._id}
                event={event}
                onUpdate={handleEdit}
                onAddSeats={handleAddSeats}
                onDelete={handleDelete}
              />
            ))
          ) : (
            <div className="admin-empty">
              No upcoming events found. Click &ldquo;Add New Event&rdquo; to create one.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
