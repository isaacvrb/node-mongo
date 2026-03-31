import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';
import { errorHandler } from '../../../middlewares/errorHandler';
import { AppError } from '../../../errors/AppError';

function mockRes() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response;
}

const req = {} as Request;
const next = vi.fn() as NextFunction;

beforeEach(() => {
  vi.clearAllMocks();
});

describe('errorHandler', () => {
  it('should handle AppError with correct statusCode', () => {
    const res = mockRes();
    errorHandler(new AppError(422, 'Unprocessable'), req, res, next);
    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({ error: 'Unprocessable' });
  });

  it('should handle Mongoose CastError as 400', () => {
    const res = mockRes();
    const castErr = new MongooseError.CastError('ObjectId', 'bad-id', '_id');
    errorHandler(castErr, req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    const body = (res.json as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(body.error).toMatch(/_id/);
  });

  it('should handle Mongoose ValidationError as 400', () => {
    const res = mockRes();
    const validErr = new MongooseError.ValidationError();
    // @ts-expect-error - manual stub
    validErr.errors = { email: { message: 'Email is required' } };
    errorHandler(validErr, req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    const body = (res.json as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(body.details).toContain('Email is required');
  });

  it('should handle duplicate key error (code 11000) as 409', () => {
    const res = mockRes();
    const dupErr = Object.assign(new Error('dup'), { code: 11000 });
    errorHandler(dupErr, req, res, next);
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringContaining('already exists') })
    );
  });

  it('should return 500 for unknown errors', () => {
    const res = mockRes();
    errorHandler(new Error('boom'), req, res, next);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error.' });
  });
});
