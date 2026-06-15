import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';

import authRoutes from './routes/auth.routes';
import usersRoutes from './routes/users.routes';
import stagiairesRoutes from './routes/stagiaires.routes';
import coursRoutes from './routes/cours.routes';
import paiementsRoutes from './routes/paiements.routes';
import evaluationsRoutes from './routes/evaluations.routes';
import presencesRoutes from './routes/presences.routes';
import attestationsRoutes from './routes/attestations.routes';
import projetsRoutes from './routes/projets.routes';
import planningRoutes from './routes/planning.routes';
import notificationsRoutes from './routes/notifications.routes';
import dashboardRoutes from './routes/dashboard.routes';

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Trop de requêtes, réessayez dans 15 minutes.' },
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/health', (_req, res) => {
  res.json({ status: 'OK', message: 'GreenPath API is running', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/stagiaires', stagiairesRoutes);
app.use('/api/cours', coursRoutes);
app.use('/api/paiements', paiementsRoutes);
app.use('/api/evaluations', evaluationsRoutes);
app.use('/api/presences', presencesRoutes);
app.use('/api/attestations', attestationsRoutes);
app.use('/api/projets', projetsRoutes);
app.use('/api/planning', planningRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

export default app;
