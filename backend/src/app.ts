import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import healthRoutes from './routes/health.routes';
import { errorHandler } from './middleware/error.middleware';

const app: Express = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check endpoint
app.use('/api/health', healthRoutes);

// Global error handler
app.use(errorHandler);

export default app;