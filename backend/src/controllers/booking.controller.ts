import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import * as bookingService from '../services/booking.service';

export const bookTickets = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const booking = await bookingService.bookTickets(
    String(req.params.id),
    req.user!.id,
    req.body?.tickets,
  );

  res.status(201).json({
    success: true,
    message: 'Tickets booked successfully',
    data: booking,
  });
});

export const addSeats = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const event = await bookingService.addSeats(String(req.params.id), req.body?.seats);

  res.status(200).json({
    success: true,
    message: 'Seats added successfully',
    data: event,
  });
});

export const getMyBookings = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const bookings = await bookingService.getMyBookings(req.user!.id);

  res.status(200).json({
    success: true,
    data: bookings,
  });
});

export const cancelBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const booking = await bookingService.cancelBooking(String(req.params.id), req.user!.id);

  res.status(200).json({
    success: true,
    message: 'Booking cancelled successfully',
    data: booking,
  });
});
