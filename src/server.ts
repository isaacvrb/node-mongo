import { env } from './config/env';
import { app } from './app';
import { logger } from './logger';
import { mongoConnect } from './database/mongo';
import mongoose from 'mongoose';

async function bootstrap() {
  await mongoConnect();

  const server = app.listen(env.PORT, () => {
    logger.info(`Server running on http://localhost:${env.PORT}`);
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutdown signal received. Closing gracefully...');
    server.close(async () => {
      await mongoose.connection.close();
      logger.info('Server and database connections closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch(err => {
  console.error(err);
  process.exit(1);
});
