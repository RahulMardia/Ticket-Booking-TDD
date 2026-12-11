import { Router } from 'express';
import * as eventController from '../controllers/event.controller';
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

export default router;
