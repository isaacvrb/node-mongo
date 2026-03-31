import { logger } from '../logger';
import { AppError } from '../errors/AppError';
import { Error as MongooseError } from 'mongoose';
import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof MongooseError.CastError) {
    res.status(400).json({ error: `Invalid value for field '${err.path}'` });
    return;
  }

  if (err instanceof MongooseError.ValidationError) {
    const details = Object.values(err.errors).map(e => e.message);
    res.status(400).json({ error: 'Validation error', details });
    return;
  }

  if ((err as { code?: number }).code === 11000) {
    res.status(409).json({ error: 'A record with this value already exists.' });
    return;
  }

  logger.error(err);
  res.status(500).json({ error: 'Internal server error.' });
}
