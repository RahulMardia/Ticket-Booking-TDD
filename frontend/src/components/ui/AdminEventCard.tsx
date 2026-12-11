import { useState } from 'react';
import { Calendar, Edit, Loader2, MapPin, PlusCircle, Save, Settings2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EventItem } from '@/redux/actions/eventActions';
import './AdminEventCard.css';
import './EventCard.css';

interface AdminEventCardProps {
  event: EventItem;
  onUpdate?: (event: EventItem) => void;
  onDelete?: (id: string) => Promise<void>;
  onAddSeats?: (id: string, seats: number) => Promise<void>;
}

const formatDateTime = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const AdminEventCard = ({ event, onUpdate, onDelete, onAddSeats }: AdminEventCardProps) => {
  const [showManage, setShowManage] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingSeats, setIsAddingSeats] = useState(false);
  const [seatsToAdd, setSeatsToAdd] = useState<number | ''>('');
  const [isSavingSeats, setIsSavingSeats] = useState(false);

  const handleDelete = async () => {
    if (!onDelete) return;
    setIsDeleting(true);
    await onDelete(event._id);
    setIsDeleting(false);
    setShowManage(false);
  };

  const handleConfirmSeats = async () => {
    if (!onAddSeats || !seatsToAdd || Number(seatsToAdd) < 1) return;
    setIsSavingSeats(true);
    await onAddSeats(event._id, Number(seatsToAdd));
    setIsSavingSeats(false);
    setSeatsToAdd('');
    setIsAddingSeats(false);
    setShowManage(false);
  };

  return (
    <div className="admin-event-card">
      {showManage && (
        <div className="admin-event-overlay">
          <div className="admin-event-overlay-header">
            <div>
              <h3 className="admin-event-overlay-title">Manage Event</h3>
              <p className="admin-event-overlay-id">{event.eventCode}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                setIsAddingSeats(false);
                setShowManage(false);
              }}
              disabled={isDeleting || isSavingSeats}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="admin-event-actions">
            {isAddingSeats ? (
              <div className="admin-event-seats-box">
                <Label htmlFor={`seats-${event._id}`} className="admin-event-seats-label">
                  Seats to Add
                </Label>
                <Input
                  id={`seats-${event._id}`}
                  type="number"
                  min={1}
                  step={1}
                  value={seatsToAdd}
                  onChange={(e) =>
                    setSeatsToAdd(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  placeholder="e.g. 50"
                  className="admin-event-seats-input"
                />
                <div className="admin-event-seats-btns">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsAddingSeats(false)}
                    disabled={isSavingSeats}
                    className="w-1/3"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleConfirmSeats}
                    disabled={isSavingSeats || !seatsToAdd || Number(seatsToAdd) < 1}
                    className="w-2/3"
                  >
                    {isSavingSeats ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    {isSavingSeats ? 'Saving...' : 'Confirm'}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <Button
                  type="button"
                  onClick={() => onUpdate?.(event)}
                  disabled={isDeleting}
                  className="admin-event-btn-edit"
                >
                  <Edit className="mr-3 h-4 w-4" />
                  Update Event Details
                </Button>
                <Button
                  type="button"
                  onClick={() => setIsAddingSeats(true)}
                  disabled={isDeleting}
                  className="admin-event-btn-seats"
                >
                  <PlusCircle className="mr-3 h-4 w-4" />
                  Add Seats
                </Button>
                <Button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="admin-event-btn-delete"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="mr-3 h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="mr-3 h-4 w-4" />
                      Delete Event
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      <div>
        <div className="event-card-top">
          <div>
            <span className="event-card-code">{event.eventCode}</span>
            <p className="event-card-category">{event.category}</p>
            <h3 className="event-card-title">{event.name}</h3>
          </div>
          <div className="event-card-price-wrap">
            <div className="event-card-price">₹{event.ticketPrice.toLocaleString()}</div>
            <div
              className={
                event.seatsAvailable > 0 ? 'event-card-seats-ok' : 'event-card-seats-out'
              }
            >
              Seats: {event.seatsAvailable}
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

      <Button
        type="button"
        variant="outline"
        className="admin-event-manage-btn"
        onClick={() => setShowManage(true)}
      >
        <Settings2 className="mr-2 h-4 w-4" />
        Manage Event
      </Button>
    </div>
  );
};

export default AdminEventCard;
