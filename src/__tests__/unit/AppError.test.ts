import { describe, it, expect } from 'vitest';
import { AppError } from '../../errors/AppError';

describe('AppError', () => {
  it('should set statusCode and message', () => {
    const err = new AppError(400, 'Bad request');
    expect(err.statusCode).toBe(400);
    expect(err.message).toBe('Bad request');
  });

  it('should be an instance of Error', () => {
    const err = new AppError(500, 'Server error');
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AppError);
  });

  it('should preserve prototype chain for instanceof checks', () => {
    const err = new AppError(404, 'Not found');
    expect(err instanceof AppError).toBe(true);
    expect(err instanceof Error).toBe(true);
  });

  it('should work with different status codes', () => {
    expect(new AppError(401, 'Unauthorized').statusCode).toBe(401);
    expect(new AppError(403, 'Forbidden').statusCode).toBe(403);
    expect(new AppError(409, 'Conflict').statusCode).toBe(409);
  });
});
