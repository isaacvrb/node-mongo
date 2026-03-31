import { describe, it, expect, vi } from 'vitest';
import { Request, Response } from 'express';
import { notFound } from '../../../middlewares/notFound';

describe('notFound', () => {
  it('should return 404 with route info', () => {
    const req = { method: 'GET', path: '/unknown' } as Request;
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    } as unknown as Response;

    notFound(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Route GET /unknown not found.',
    });
  });

  it('should include method in error message', () => {
    const req = { method: 'DELETE', path: '/foo/bar' } as Request;
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    } as unknown as Response;

    notFound(req, res);

    const body = (res.json as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(body.error).toContain('DELETE');
    expect(body.error).toContain('/foo/bar');
  });
});
