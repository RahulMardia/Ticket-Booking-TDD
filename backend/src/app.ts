import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';
import eventRoutes from './routes/event.routes';
import bookingRoutes from './routes/booking.routes';
import { errorHandler } from './middleware/error.middleware';

const app: Express = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check endpoint
app.use('/api/health', healthRoutes);

// Auth endpoints
app.use('/api/auth', authRoutes);

// Event endpoints
app.use('/api/events', eventRoutes);

// Booking endpoints
app.use('/api/bookings', bookingRoutes);

// Global error handler
app.use(errorHandler);

export default app;
