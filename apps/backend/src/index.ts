import dotenv from 'dotenv';
dotenv.config();

import app from './app';

const PORT = process.env.PORT || 3001;

const server = app.listen(PORT, () => {
  console.log(`🚀 GreenPath API démarrée sur le port ${PORT}`);
  console.log(`🌍 Environnement: ${process.env.NODE_ENV}`);
});

process.on('SIGTERM', () => {
  server.close(() => {
    console.log('Serveur arrêté proprement');
    process.exit(0);
  });
});
