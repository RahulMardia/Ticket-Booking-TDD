import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Event Ticket Booking API is running.',
    timestamp: new Date().toISOString(),
  });
});

export default router;
