import { env } from '../config/env';
import { logger } from '../logger';
import { connect } from 'mongoose';

export async function mongoConnect(): Promise<void> {
  try {
    logger.info('Connecting to MongoDB...');
    await connect(env.MONGO_URI);
    logger.info('Connected to MongoDB successfully!');
  } catch (error) {
    logger.error({ error }, 'Failed to connect to MongoDB');
    process.exit(1);
  }
}
