import { Router } from 'express';
import * as bookingController from '../controllers/booking.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Protected: Get logged-in user's bookings
router.get('/me', authenticate, bookingController.getMyBookings);

// Protected: Cancel a booking (owner only, before event starts)
router.post('/:id/cancel', authenticate, bookingController.cancelBooking);

export default router;
