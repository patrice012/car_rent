import app from './app';
import { connectDatabase } from './config/database';

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur le port ${PORT}`);
      console.log(`📍 Environnement : ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check : http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('❌ Échec du démarrage du serveur :', error);
    process.exit(1);
  }
};

process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));

startServer();
