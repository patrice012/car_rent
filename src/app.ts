import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/authRoutes';
import vehiculeRoutes from './routes/vehiculeRoutes';
import reservationRoutes from './routes/reservationRoutes';

dotenv.config();

const app: Application = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/vehicules', vehiculeRoutes);
app.use('/api/reservations', reservationRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'Route introuvable' });
});

app.use(errorHandler);

export default app;
