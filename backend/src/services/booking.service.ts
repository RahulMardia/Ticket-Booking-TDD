import Booking from '../models/Booking';
import Event from '../models/Event';
import { AppError } from '../utils/AppError';

const assertPositiveWholeNumber = (value: unknown, fieldLabel: string): number => {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new AppError(`${fieldLabel} must be a whole number of at least 1`, 400);
  }
  return value;
};

export const bookTickets = async (eventId: string, userId: string, ticketsInput: unknown) => {
  const tickets = assertPositiveWholeNumber(ticketsInput, 'Ticket count');

  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  if (event.dateTime <= new Date()) {
    throw new AppError('Cannot book tickets for a past event', 400);
  }

  if (tickets > event.seatsAvailable) {
    throw new AppError('Not enough seats available', 400);
  }

  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      seatsAvailable: { $gte: tickets },
      dateTime: { $gt: new Date() },
    },
    { $inc: { seatsAvailable: -tickets } },
    { new: true },
  );

  if (!updatedEvent) {
    throw new AppError('Not enough seats available', 400);
  }

  try {
    const booking = await Booking.create({
      user: userId,
      event: event._id,
      tickets,
      totalPrice: event.ticketPrice * tickets,
      status: 'confirmed',
    });

    return booking.populate('event');
  } catch (error) {
    await Event.findByIdAndUpdate(eventId, { $inc: { seatsAvailable: tickets } });
    throw error;
  }
};

export const addSeats = async (eventId: string, seatsInput: unknown) => {
  const seats = assertPositiveWholeNumber(seatsInput, 'Seat count');

  const updatedEvent = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { seatsAvailable: seats } },
    { new: true },
  );

  if (!updatedEvent) {
    throw new AppError('Event not found', 404);
  }

  return updatedEvent;
};

export const getMyBookings = async (userId: string) => {
  return Booking.find({ user: userId }).populate('event').sort({ bookedAt: -1 });
};

export const cancelBooking = async (bookingId: string, userId: string) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.user.toString() !== userId) {
    throw new AppError('You are not authorized to cancel this booking', 403);
  }

  if (booking.status === 'cancelled') {
    throw new AppError('Booking is already cancelled', 400);
  }

  const event = await Event.findById(booking.event);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  if (event.dateTime <= new Date()) {
    throw new AppError('Cannot cancel a booking after the event has started', 400);
  }

  const cancelledBooking = await Booking.findOneAndUpdate(
    { _id: bookingId, status: 'confirmed' },
    { status: 'cancelled' },
    { new: true },
  );

  if (!cancelledBooking) {
    throw new AppError('Booking is already cancelled', 400);
  }

  await Event.findByIdAndUpdate(event._id, {
    $inc: { seatsAvailable: booking.tickets },
  });

  return cancelledBooking.populate('event');
};
