import { describe, it, expect, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { validate, validateQuery } from '../../../middlewares/validate';
import { z } from 'zod';

function mockRes() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response;
  return res;
}

const schema = z.object({
  name: z.string().min(1),
  age: z.number().int().min(0),
});

describe('validate (body)', () => {
  it('should call next() when body is valid', () => {
    const req = { body: { name: 'Alice', age: 25 } } as Request;
    const res = mockRes();
    const next = vi.fn() as NextFunction;

    validate(schema)(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('should replace req.body with parsed data', () => {
    const req = { body: { name: '  Alice  ', age: 25 } } as Request;
    const res = mockRes();
    const next = vi.fn() as NextFunction;

    const trimSchema = z.object({ name: z.string().trim(), age: z.number() });
    validate(trimSchema)(req, res, next);

    expect(req.body.name).toBe('Alice');
  });

  it('should return 400 when body is invalid', () => {
    const req = { body: { name: '', age: -1 } } as Request;
    const res = mockRes();
    const next = vi.fn() as NextFunction;

    validate(schema)(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ error: 'Validation error' }));
  });

  it('should include field errors in response', () => {
    const req = { body: {} } as Request;
    const res = mockRes();
    const next = vi.fn() as NextFunction;

    validate(schema)(req, res, next);

    const body = (res.json as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(body.details).toBeDefined();
  });
});

describe('validateQuery', () => {
  it('should call next() when query is valid', () => {
    const querySchema = z.object({ page: z.coerce.number().default(1) });
    const req = { query: { page: '2' } } as unknown as Request;
    const res = mockRes();
    const next = vi.fn() as NextFunction;

    validateQuery(querySchema)(req, res, next);

    expect(next).toHaveBeenCalledOnce();
  });

  it('should assign coerced values to req.query', () => {
    const querySchema = z.object({ page: z.coerce.number().default(1) });
    const req = { query: { page: '3' } } as unknown as Request;
    const res = mockRes();
    const next = vi.fn() as NextFunction;

    validateQuery(querySchema)(req, res, next);

    expect((req.query as unknown as { page: number }).page).toBe(3);
  });

  it('should return 400 when query is invalid', () => {
    const querySchema = z.object({ page: z.coerce.number().min(1) });
    const req = { query: { page: 'abc' } } as unknown as Request;
    const res = mockRes();
    const next = vi.fn() as NextFunction;

    validateQuery(querySchema)(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
