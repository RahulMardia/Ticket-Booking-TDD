import { Router } from 'express';
import * as eventController from '../controllers/event.controller';
import * as bookingController from '../controllers/booking.controller';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware';

const router = Router();

// Admin: Create a new event
router.post('/', authenticate, authorizeAdmin, eventController.createEvent);

// Protected: List all upcoming events
router.get('/', authenticate, eventController.getUpcomingEvents);

// Protected: Search events (must be declared before /:id routes)
router.get('/search', authenticate, eventController.searchEvents);

// Admin: Update an event
router.put('/:id', authenticate, authorizeAdmin, eventController.updateEvent);

// Admin: Delete an event
router.delete('/:id', authenticate, authorizeAdmin, eventController.deleteEvent);

// Protected: Book tickets for an event
router.post('/:id/book', authenticate, bookingController.bookTickets);

// Admin: Add seats to an event
router.post('/:id/add-seats', authenticate, authorizeAdmin, bookingController.addSeats);

export default router;
